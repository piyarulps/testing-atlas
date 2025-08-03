import { constructLogDetails } from 'common/utilities';
import { eventHelper } from 'internal/event-helper';
import { fieldInfo } from 'internal/field-info';
import { FieldType } from 'common/field-type';
import { GROUP } from 'internal/sdk-communication';
import { instanceContext } from 'common/instance-context';
import { InternalEvent } from 'common/event-type';
import { ManagedCommunication } from 'common/managed-communication';
import { MessageParticipant } from 'common/message-participant';
import { InputField, Logger, LogMessage } from 'hosted-utils';

type AutofillConfig = {
  cardDetailAutofillAttribute: string;
  hiddenCardDetailAutofillAttribute: string;
  sendTo: MessageParticipant[];
  subscribeFrom: MessageParticipant[];
  formatter: Function;
};

const HIDDEN_CARD_DETAIL_ELEMENT_ID = 'hidden-card-detail';
const CARD_NUMBER_ATTRIBUTE = 'cc-number';
const EXPIRY_DATE_ATTRIBUTE = 'cc-exp';
const EXPIRY_MONTH_ATTRIBUTE = 'cc-exp-month';
const EXPIRY_YEAR_ATTRIBUTE = 'cc-exp-year';
const EXPIRY_DATE_CHROME_SAFARI_PATTERN = /^\d{1,2}\/\d{4}$/;
const EXPIRY_DATE_FIREFOX_PATTERN = /^\d{4}-\d{2}$/;
const EXPIRY_YEAR_PATTERN = /^\d{4}$/;

class AutofillHandler {
  private autofillConfig: AutofillConfig;

  enableAutofill(): void {
    this.autofillConfig = this.createConfig();
    if (this.autofillConfig) {
      this.registerAutofillListener();
      this.registerHiddenAutofillListener();
      this.subscribeForAutofillEvent();
    }
  }

  private registerAutofillListener(): void {
    const inputField = InputField.getFirstInputElement();
    inputField.autocomplete = this.autofillConfig.cardDetailAutofillAttribute;
    InputField.addEventListener(inputField, 'input', (event) => {
      if (InputField.isAutofill(event)) {
        const { value } = inputField;
        InputField.setValue(InputField.getFirstInputElement(), '');
        eventHelper.processExtractedValueFromEvent(this.autofillConfig.formatter(value));
        Logger.log(LogMessage.createAutofillEvent(), constructLogDetails());
      }
    });
  }

  private registerHiddenAutofillListener(): void {
    const hiddenCardDetail = document.getElementById(HIDDEN_CARD_DETAIL_ELEMENT_ID) as HTMLInputElement;
    hiddenCardDetail.autocomplete = this.autofillConfig.hiddenCardDetailAutofillAttribute;
    InputField.addEventListener(hiddenCardDetail, 'input', () => {
      this.sendAutofillEvent(hiddenCardDetail.value);
      this.recreateHiddenCardDetailElement(hiddenCardDetail);
      this.registerHiddenAutofillListener();
    });
  }

  private recreateHiddenCardDetailElement(hiddenCardDetail: HTMLInputElement): void {
    hiddenCardDetail.parentElement.removeChild(hiddenCardDetail);
    const newHiddenCardDetail = document.createElement('input');
    newHiddenCardDetail.id = HIDDEN_CARD_DETAIL_ELEMENT_ID;
    newHiddenCardDetail.spellcheck = false;
    newHiddenCardDetail.tabIndex = -1;
    newHiddenCardDetail.autocomplete = this.autofillConfig.hiddenCardDetailAutofillAttribute;
    newHiddenCardDetail.setAttribute('autocorrect', 'off');
    newHiddenCardDetail.setAttribute('aria-hidden', 'true');
    newHiddenCardDetail.setAttribute('autocapitalize', 'none');
    document.body.insertBefore(newHiddenCardDetail, InputField.getFirstInputElement().nextSibling);
  }

  private sendAutofillEvent(value: string): void {
    for (const sendTo of this.autofillConfig.sendTo) {
      ManagedCommunication.send(InternalEvent.Autofill, GROUP, sendTo, value);
    }
  }

  private subscribeForAutofillEvent(): void {
    for (const subscribeFrom of this.autofillConfig.subscribeFrom) {
      ManagedCommunication.subscribe(InternalEvent.Autofill, GROUP, subscribeFrom, (message) => {
        InputField.setValue(InputField.getFirstInputElement(), '');
        eventHelper.processExtractedValueFromEvent(this.autofillConfig.formatter(message));
      });
    }
  }

  private formatCardExpiry(value: string): string {
    if (EXPIRY_DATE_CHROME_SAFARI_PATTERN.test(value)) {
      return value.replace(/\/\d{2}/, '');
    }
    if (EXPIRY_DATE_FIREFOX_PATTERN.test(value)) {
      const month = value.replace(/\d{4}-/, '');
      const year = value.replace(/-\d{2}/, '').replace(/\d{2}/, '');
      return month + year;
    }
    return value;
  }

  private formatExpiryYear(value: string): string {
    if (EXPIRY_DATE_CHROME_SAFARI_PATTERN.test(value)) {
      return value.replace(/\d{1,2}\/\d{2}/, '');
    }
    if (EXPIRY_DATE_FIREFOX_PATTERN.test(value)) {
      return value.replace(/-\d{2}/, '').replace(/\d{2}/, '');
    }
    if (EXPIRY_YEAR_PATTERN.test(value)) {
      return value.replace(/\d{2}/, '');
    }
    return value;
  }

  private formatExpiryMonth(value: string): string {
    if (EXPIRY_DATE_CHROME_SAFARI_PATTERN.test(value)) {
      return value.replace(/\/\d{4}/, '');
    }
    if (EXPIRY_DATE_FIREFOX_PATTERN.test(value)) {
      return value.replace(/\d{4}-/, '');
    }
    return value;
  }

  private createConfig(): AutofillConfig {
    switch (fieldInfo.type) {
      case FieldType.CardNumber:
        return {
          cardDetailAutofillAttribute: CARD_NUMBER_ATTRIBUTE,
          hiddenCardDetailAutofillAttribute: EXPIRY_DATE_ATTRIBUTE,
          sendTo: instanceContext.forInstanceId().hasExpiryDate
            ? [MessageParticipant.ExpiryDate]
            : [MessageParticipant.ExpiryMonth, MessageParticipant.ExpiryYear],
          subscribeFrom: [MessageParticipant.ExpiryDate],
          formatter: (value: string): string =>
            value,
        };
      case FieldType.ExpiryDate:
        return {
          cardDetailAutofillAttribute: EXPIRY_DATE_ATTRIBUTE,
          hiddenCardDetailAutofillAttribute: CARD_NUMBER_ATTRIBUTE,
          sendTo: [MessageParticipant.CardNumber],
          subscribeFrom: [MessageParticipant.CardNumber],
          formatter: this.formatCardExpiry,
        };
      case FieldType.ExpiryMonth:
        return {
          cardDetailAutofillAttribute: EXPIRY_MONTH_ATTRIBUTE,
          hiddenCardDetailAutofillAttribute: EXPIRY_YEAR_ATTRIBUTE,
          sendTo: [MessageParticipant.ExpiryYear],
          subscribeFrom: [MessageParticipant.CardNumber, MessageParticipant.ExpiryYear],
          formatter: this.formatExpiryMonth,
        };
      case FieldType.ExpiryYear:
        return {
          cardDetailAutofillAttribute: EXPIRY_YEAR_ATTRIBUTE,
          hiddenCardDetailAutofillAttribute: EXPIRY_MONTH_ATTRIBUTE,
          sendTo: [MessageParticipant.ExpiryMonth],
          subscribeFrom: [MessageParticipant.CardNumber, MessageParticipant.ExpiryMonth],
          formatter: this.formatExpiryYear,
        };
      default:
        return undefined;
    }
  }
}

const autofillHandler = new AutofillHandler();

export { autofillHandler, AutofillHandler };

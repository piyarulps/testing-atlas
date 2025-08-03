import { accessibilityHelper } from 'internal/accessibility-helper';
import { EventMessage } from 'common/messages/event';
import { FieldType } from 'common/field-type';
import { ManagedCommunication } from 'common/managed-communication';
import { MessageParticipant } from 'common/message-participant';
import { RequestFactory } from 'internal/internal-handlers';
import {
  CardValidation,
  FieldFormatter,
  FormatterFactory,
  InputField,
  iosHelper,
  Key,
  PaymentInstrumentValidation,
} from 'hosted-utils';
import { GROUP, SDKCommunication } from 'internal/sdk-communication';
import { InteractionEvent, InternalEvent } from 'common/event-type';

class EventHelper {
  private fieldType: FieldType;

  private formatter: FieldFormatter;

  private lastInputValue = '';

  private isValid = false;

  private cardBrand: string;

  private cardNumberSeparator = '';

  private matchAllSeparators: RegExp;

  private allowedKeys: Array<Key.Definition>;

  private isCut = false;

  private optionalCvv = false;

  private noValidationEventsEmitted = true;

  focus(): void {
    this.send(InteractionEvent.Focus);
  }

  blur(): void {
    this.formatContent();
    this.formatExpiryMonth();
    this.send(InteractionEvent.Blur);
    this.toggleValidationState();
  }

  keyDown(event: KeyboardEvent): void {
    if (this.handleEvent(event)) {
      this.input();
    }
  }

  keyPress(event: KeyboardEvent): void {
    if (this.handleEvent(event)) {
      this.input();
    }
  }

  paste(event: UIEvent): void {
    const value = InputField.getClip(event);
    this.processExtractedValueFromEvent(value, event);
  }

  keyUp(event: KeyboardEvent): void {
    if (Key.isMobileDeviceKey(event)) {
      this.mobileDeviceInput();
    } else {
      this.formatContent();
      InputField.preventDefault(event);
    }
  }

  drop(event: DragEvent): void {
    const value = event.dataTransfer.getData('text');
    this.processExtractedValueFromEvent(value, event);
  }

  init(fieldType: FieldType, separator: string, optionalCvv: boolean): void {
    this.addClassToInputField();
    this.setFieldType(fieldType);
    this.setCardNumberSeparator(separator);
    this.allowedKeys = resolveAllowedKeys(fieldType, separator);
    this.formatter = resolveFormatter(fieldType, separator);
    registerInteractionListeners(this);
    if (iosHelper.isDeviceIos()) {
      createHiddenElement();
      iosHelper.registerForTouchStartEvent();
    }
    this.setOptionalCvv(optionalCvv);

    this.subscribeForDateChange();
  }

  updateInvalidState(): void {
    this.isValid = false;
    this.addClassToInputField();
    accessibilityHelper.toggleInvalidLabel();
  }

  processExtractedValueFromEvent(addition: string, event?: UIEvent | DragEvent): void {
    addition = addition.replace(/\D/g, '');
    const element = InputField.getFirstInputElement();
    const selection = InputField.getSelectionRange(element);
    const maxLength = resolveMaxLength(this.fieldType, this.cardBrand);
    const result = this.formatter.add(element.value, addition, selection.begin, selection.end, maxLength);
    InputField.setValue(element, result.value, result.offset);
    if (event) {
      InputField.preventDefault(event);
    }
    this.input();
  }

  private input(): void {
    const currentInputValue = this.getCurrentValue();
    if (currentInputValue !== this.lastInputValue) {
      const lastCardBrand = this.cardBrand;
      const isLastValueValid = this.isValid;
      this.isValid = this.validateValue(currentInputValue, this.cardBrand);
      if (this.fieldType === FieldType.CardNumber) {
        this.cardBrand = CardValidation.getCardBrandNameByCardNumber(currentInputValue);
      }

      this.lastInputValue = currentInputValue;

      if (this.cardBrand !== lastCardBrand && this.fieldType === FieldType.CardNumber) {
        this.send(InteractionEvent.CardBrandRecognition);
      }
      this.send(InteractionEvent.FieldValueChange);

      this.emitValidOrInvalidEvent(isLastValueValid, this.isValid);
      if (this.fieldType === FieldType.ExpiryYear || this.fieldType === FieldType.ExpiryMonth) {
        this.triggerValidateForTheOtherExpiryDateField();
      }
    }
  }

  private triggerValidateForTheOtherExpiryDateField(): void {
    if (RequestFactory.getExpiryMonth().length === 2 && RequestFactory.getExpiryYear().slice(2).length === 2) {
      const recipient
        = this.fieldType === FieldType.ExpiryMonth ? MessageParticipant.ExpiryYear : MessageParticipant.ExpiryMonth;
      ManagedCommunication.send(InternalEvent.TriggerValidateFieldState, GROUP, recipient, this.isValid);
    }
  }

  private handleEvent(event: KeyboardEvent): boolean {
    if (event.keyCode === undefined) {
      return false;
    }
    if (Key.isMobileDeviceKey(event)) {
      return false;
    }
    const key = Key.find(event.which || event.keyCode, this.allowedKeys);
    if (this.handleCutEvent(event, key) || this.preventUndoRedoDefaultBehavior(event, key)) {
      return false;
    }
    if (Key.isModifier(event)) {
      return false;
    }
    const input = InputField.getFirstInputElement();
    const nextChar = InputField.getNextChar(input);
    const selection = InputField.getSelectionRange(input);
    if (key === Key.ENTER) {
      InputField.preventDefault(event);
      this.send(InteractionEvent.Submit);
      return false;
    }
    if (key === Key.DELETE && /\D/.test(nextChar) && selection.length === 0) {
      InputField.preventDefault(event);
      return false;
    }
    if (key === Key.RIGHT && nextChar && /\D/.test(nextChar) && this.fieldType === FieldType.ExpiryDate) {
      const separatorStart = input.value.search(/\D/);
      InputField.moveCursor(input, separatorStart + 3);
      InputField.preventDefault(event);
      return false;
    }
    const prevChar = InputField.getPrevChar(input);
    if (
      ((key === Key.BACKSPACE && selection.length === 0) || key === Key.LEFT)
      && prevChar
      && /\D/.test(prevChar)
      && this.fieldType === FieldType.ExpiryDate
    ) {
      const separatorStart = input.value.search(/\D/);
      InputField.moveCursor(input, separatorStart);
      InputField.preventDefault(event);
      return false;
    }
    if (!key || key === Key.X || key === Key.Y || key === Key.Z) {
      InputField.preventDefault(event);
      this.send(InteractionEvent.InvalidCharacter);
      return false;
    }
    if (key.value) {
      const maxLength = resolveMaxLength(this.fieldType, this.cardBrand);
      const result = this.formatter.add(input.value, key.value, selection.begin, selection.end, maxLength);
      InputField.setValue(input, result.value, result.offset);
      InputField.preventDefault(event);
    }
    if (key === Key.DELETE) {
      const result = this.formatter.del(input.value, selection.begin, selection.end);
      InputField.setValue(input, result.value, result.offset);
      InputField.preventDefault(event);
    }
    if (key === Key.BACKSPACE) {
      const result = this.formatter.backspace(input.value, selection.begin, selection.end);
      InputField.setValue(input, result.value, result.offset);
      InputField.preventDefault(event);
    }
    return true;
  }

  private mobileDeviceInput(): void {
    const input = InputField.getFirstInputElement();
    const currentInputValue = this.getCurrentValue();
    if (currentInputValue !== this.lastInputValue) {
      if (this.containsInvalidCharacter(currentInputValue)) {
        this.send(InteractionEvent.InvalidCharacter);
        const maxLength = resolveMaxLength(this.fieldType, this.cardBrand);
        const result = this.formatter.format(this.lastInputValue, maxLength);
        InputField.setValue(input, result.value, result.offset);
      } else {
        const maxLength = resolveMaxLength(this.fieldType, this.cardBrand);
        const result = this.formatter.format(input.value, maxLength);
        InputField.setValue(input, result.value, result.offset);
        this.input();
      }
    }
  }

  private containsInvalidCharacter(value: string): boolean {
    if (this.fieldType === FieldType.ExpiryDate) {
      return !/^\d?\d?(\s\/\s)?\d?\d?$/.test(value);
    }
    return !/^\d{0,}$/.test(value);
  }

  private setFieldType(fieldType: FieldType): void {
    this.fieldType = fieldType;
    if (fieldType === FieldType.Cvv) {
      SDKCommunication.subscribe(InteractionEvent.CardBrandRecognition, (message: EventMessage) => {
        this.handleCardBrandRecognition(message.cardBrand);
      });
    }
  }

  private setCardNumberSeparator(cardNumberSeparator: string): void {
    this.cardNumberSeparator = cardNumberSeparator;
    this.matchAllSeparators = new RegExp(cardNumberSeparator, 'g');
  }

  private send(eventType: InteractionEvent): void {
    const eventMessage = new EventMessage();
    eventMessage.type = eventType;
    eventMessage.cardBrand = this.fieldType === FieldType.CardNumber ? this.cardBrand : undefined;
    eventMessage.isEmpty = !this.lastInputValue;
    SDKCommunication.send(eventType, eventMessage);
    if (eventType === InteractionEvent.Valid || eventType === InteractionEvent.Invalid) {
      this.noValidationEventsEmitted = false;
    }
  }

  private validateValue(value: string, cardBrand: string): boolean {
    switch (this.fieldType) {
      case FieldType.CardNumber:
        return PaymentInstrumentValidation.validateCardNumber(value);
      case FieldType.Cvv:
        return (!value && this.optionalCvv) || PaymentInstrumentValidation.validateCvv(value, cardBrand);
      case FieldType.ExpiryDate:
        return PaymentInstrumentValidation.validateExpiryDate(value);
      case FieldType.ExpiryYear:
        return PaymentInstrumentValidation.validateExpiryYear(value);
      case FieldType.ExpiryMonth:
        return PaymentInstrumentValidation.validateExpiryMonth(value, RequestFactory.getExpiryYear().slice(2));
      default:
    }
  }

  private emitValidOrInvalidEvent(isLastValueValid: boolean, isCurrentValueValid: boolean): void {
    if (!isLastValueValid && isCurrentValueValid) {
      this.send(InteractionEvent.Valid);
      this.addClassToInputField();
    }
    if (isLastValueValid && !isCurrentValueValid) {
      this.send(InteractionEvent.Invalid);
      this.addClassToInputField();
    }
    if (
      this.noValidationEventsEmitted
      && resolveMinLength(this.fieldType, this.cardBrand) === this.lastInputValue.length
    ) {
      this.send(isCurrentValueValid ? InteractionEvent.Valid : InteractionEvent.Invalid);
    }
  }

  private toggleValidationState(): void {
    if (this.isValid) {
      accessibilityHelper.toggleValidLabel();
    } else {
      accessibilityHelper.toggleInvalidLabel();
    }
  }

  private handleCardBrandRecognition(cardBrandName: string): void {
    this.cardBrand = cardBrandName;
    const isLastValueValid = this.isValid;
    this.isValid = this.validateValue(this.lastInputValue, this.cardBrand);
    this.emitValidOrInvalidEvent(isLastValueValid, this.isValid);
    this.toggleValidationState();
  }

  private getCurrentValue(): string {
    let currentValue = InputField.getFirstInputElement().value;
    if (this.fieldType === FieldType.CardNumber && this.cardNumberSeparator.length > 0) {
      currentValue = currentValue.replace(this.matchAllSeparators, '');
    }
    return currentValue;
  }

  private addClassToInputField(): void {
    const inputClass = this.isValid ? 'valid' : 'invalid';
    InputField.getFirstInputElement().setAttribute('class', inputClass);
  }

  private formatContent(): void {
    if (this.isCut) {
      this.isCut = false;
      const maxLength = resolveMaxLength(this.fieldType, this.cardBrand);
      const element = InputField.getFirstInputElement();
      const result = this.formatter.format(element.value, maxLength);
      InputField.setValue(element, result.value, result.offset);
      this.input();
    }
  }

  private preventUndoRedoDefaultBehavior(event: KeyboardEvent, key: Key.Definition): boolean {
    if ((event.ctrlKey && key === Key.Z) || (event.ctrlKey && key === Key.Y)) {
      InputField.preventDefault(event);
      return true;
    }
    return false;
  }

  private handleCutEvent(event: KeyboardEvent, key: Key.Definition): boolean {
    if ((event.ctrlKey && key === Key.X) || (event.shiftKey && key === Key.DELETE)) {
      this.isCut = true;
      return true;
    }
    return false;
  }

  private setOptionalCvv(optionalCvv: boolean): void {
    if (this.fieldType === FieldType.Cvv && optionalCvv) {
      this.optionalCvv = optionalCvv;
      this.send(InteractionEvent.Valid);
      this.isValid = true;
    }
  }

  private subscribeForDateChange(): void {
    if (this.fieldType === FieldType.ExpiryYear || this.fieldType === FieldType.ExpiryMonth) {
      SDKCommunication.on(InternalEvent.AllFramesReady, () => {
        const participant
          = this.fieldType === FieldType.ExpiryMonth ? MessageParticipant.ExpiryYear : MessageParticipant.ExpiryMonth;
        ManagedCommunication.subscribe(InternalEvent.TriggerValidateFieldState, GROUP, participant, () => {
          const isLastValueValid = this.isValid;
          this.isValid = this.validateValue(this.getCurrentValue(), this.cardBrand);
          this.emitValidOrInvalidEvent(isLastValueValid, this.isValid);
        });
      });
    }
  }

  private formatExpiryMonth(): void {
    if (this.fieldType === FieldType.ExpiryMonth && this.getCurrentValue() === '1') {
      InputField.getFirstInputElement().value = '01';
      this.lastInputValue = this.getCurrentValue();
      this.isValid = true;
      this.emitValidOrInvalidEvent(!this.isValid, this.isValid);
      this.triggerValidateForTheOtherExpiryDateField();
    }
  }
}

const eventHelper = new EventHelper();

function registerInteractionListeners(instance: EventHelper): void {
  const inputField = InputField.getFirstInputElement();

  let focusedManually = false;
  let blurredManually = false;

  InputField.addEventListener(inputField, 'focus', (event) => {
    if (!focusedManually && !isFromSafariAutofill(event)) {
      instance.focus();
    }
    focusedManually = false;
  });
  InputField.addEventListener(inputField, 'blur', (event) => {
    if (!blurredManually && !isFromSafariAutofill(event)) {
      instance.blur();
    }
    blurredManually = false;
  });
  InputField.addEventListener(inputField, 'keydown', (event: KeyboardEvent) => {
    instance.keyDown(event);
  });
  InputField.addEventListener(inputField, 'keypress', (event: KeyboardEvent) => {
    instance.keyPress(event);
  });
  InputField.addEventListener(inputField, 'paste', (event: UIEvent) => {
    instance.paste(event);
  });
  InputField.addEventListener(inputField, 'keyup', (event: KeyboardEvent) => {
    instance.keyUp(event);
  });
  InputField.addEventListener(inputField, 'drop', (event: DragEvent) => {
    instance.drop(event);
  });
  if (iosHelper.isDeviceIos()) {
    InputField.addEventListener(inputField, 'mouseleave', () => {
      focusHiddenElement();
    });
    InputField.addEventListener(inputField, 'mouseup', () => {
      focusedManually = true;
      blurredManually = true;
      focusHiddenElement();
      InputField.getFirstInputElement().focus();
    });
  }
}

function resolveAllowedKeys(fieldType: FieldType, cardNumberSeparator: string): Array<Key.Definition> {
  switch (fieldType) {
    case FieldType.CardNumber:
      return resolveCardNumberAllowedKeys(cardNumberSeparator);
    case FieldType.ExpiryDate:
      return Key.getKeySet(Key.SPACE, Key.SLASH);
    case FieldType.ExpiryMonth:
    case FieldType.ExpiryYear:
    case FieldType.Cvv:
      return Key.getKeySet();
    default:
  }
}

function resolveFormatter(fieldType: FieldType, cardNumberSeparator: string): FieldFormatter {
  switch (fieldType) {
    case FieldType.CardNumber:
      return FormatterFactory.newCardNumber(cardNumberSeparator);
    case FieldType.ExpiryDate:
      return FormatterFactory.newExpiryDate();
    case FieldType.ExpiryMonth:
      return FormatterFactory.newExpiryMonth();
    default:
      return FormatterFactory.newGeneral();
  }
}

function resolveMaxLength(fieldType: FieldType, cardBrand: string): number {
  const cardBrandPattern = CardValidation.getCardBrandValidationPatternByName(cardBrand);
  switch (fieldType) {
    case FieldType.CardNumber:
      return cardBrandPattern ? cardBrandPattern.lengths.sort((a, b) =>
        b - a)[0] : 20;
    case FieldType.Cvv:
      return cardBrandPattern ? cardBrandPattern.codeLength : 4;
    case FieldType.ExpiryDate:
      return 7;
    case FieldType.ExpiryMonth:
    case FieldType.ExpiryYear:
      return 2;
    default:
  }
}

function resolveMinLength(fieldType: FieldType, cardBrand: string): number {
  const cardBrandPattern = CardValidation.getCardBrandValidationPatternByName(cardBrand);
  switch (fieldType) {
    case FieldType.CardNumber:
      return cardBrandPattern ? cardBrandPattern.lengths.sort((a, b) =>
        a - b)[0] : 12;
    case FieldType.Cvv:
      return cardBrandPattern ? cardBrandPattern.codeLength : 3;
    case FieldType.ExpiryDate:
      return 7;
    case FieldType.ExpiryMonth:
    case FieldType.ExpiryYear:
      return 2;
    default:
  }
}

function resolveCardNumberAllowedKeys(cardNumberSeparator: string): Array<Key.Definition> {
  if (cardNumberSeparator === Key.SPACE.value) {
    return Key.getKeySet(Key.SPACE);
  }
  if (cardNumberSeparator === Key.DASH.value) {
    return Key.getKeySet(Key.DASH);
  }
  return Key.getKeySet();
}

function createHiddenElement(): void {
  const hiddenButton = document.createElement('button');

  hiddenButton.id = 'hiddenButton';
  hiddenButton.type = 'button';
  hiddenButton.style.height = '0px';
  hiddenButton.style.width = '0px';
  hiddenButton.style.opacity = '0';
  hiddenButton.style.padding = '0';
  hiddenButton.style.position = 'absolute';
  hiddenButton.style.left = '-200%';
  hiddenButton.style.top = '0px';
  hiddenButton.setAttribute('aria-hidden', 'true');

  document.body.insertBefore(hiddenButton, InputField.getFirstInputElement());
}

function focusHiddenElement(): void {
  const hiddenButton = document.body.querySelector('#hiddenButton');
  (hiddenButton as HTMLButtonElement).focus();
}

function isFromSafariAutofill(event: Event): boolean {
  return /Safari/.test(navigator.userAgent) && /Apple Computer/.test(navigator.vendor) && !event.isTrusted;
}

export { eventHelper, EventHelper };

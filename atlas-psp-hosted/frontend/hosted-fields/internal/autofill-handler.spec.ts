import * as Utilities from 'common/utilities';
import { autofillHandler } from 'internal/autofill-handler';
import { eventHelper } from 'internal/event-helper';
import { fieldInfo } from 'internal/field-info';
import { FieldType } from 'common/field-type';
import { GROUP } from 'internal/sdk-communication';
import { instanceContext } from 'common/instance-context';
import { InternalEvent } from 'common/event-type';
import { ManagedCommunication } from 'common/managed-communication';
import { MessageParticipant } from 'common/message-participant';
import {
  InputField, LogDetails, Logger, LogMessage,
} from 'hosted-utils';

const CARD_NUMBER = '4111111111111111';
const HIDDEN_CARD_DETAIL_ELEMENT_ID = 'hidden-card-detail';
const CARD_NUMBER_ATTRIBUTE = 'cc-number';
const EXPIRY_DATE_ATTRIBUTE = 'cc-exp';
const EXPIRY_MONTH_ATTRIBUTE = 'cc-exp-month';
const EXPIRY_YEAR_ATTRIBUTE = 'cc-exp-year';
const AUTOFILL_CONFIGS = [
  {
    fieldType: FieldType.CardNumber,
    cardDetailAutofillAttribute: CARD_NUMBER_ATTRIBUTE,
    hiddenCardDetailAutofillAttribute: EXPIRY_DATE_ATTRIBUTE,
    sendTo: [MessageParticipant.ExpiryDate],
    subscribeFrom: [MessageParticipant.ExpiryDate],
  },
  {
    fieldType: FieldType.ExpiryDate,
    cardDetailAutofillAttribute: EXPIRY_DATE_ATTRIBUTE,
    hiddenCardDetailAutofillAttribute: CARD_NUMBER_ATTRIBUTE,
    sendTo: [MessageParticipant.CardNumber],
    subscribeFrom: [MessageParticipant.CardNumber],
  },
  {
    fieldType: FieldType.ExpiryMonth,
    cardDetailAutofillAttribute: EXPIRY_MONTH_ATTRIBUTE,
    hiddenCardDetailAutofillAttribute: EXPIRY_YEAR_ATTRIBUTE,
    sendTo: [MessageParticipant.ExpiryYear],
    subscribeFrom: [MessageParticipant.CardNumber, MessageParticipant.ExpiryYear],
  },
  {
    fieldType: FieldType.ExpiryYear,
    cardDetailAutofillAttribute: EXPIRY_YEAR_ATTRIBUTE,
    hiddenCardDetailAutofillAttribute: EXPIRY_MONTH_ATTRIBUTE,
    sendTo: [MessageParticipant.ExpiryMonth],
    subscribeFrom: [MessageParticipant.CardNumber, MessageParticipant.ExpiryMonth],
  },
];
const LOG_DETAILS: LogDetails = {
  environmentUrl: 'env-url',
  clientInfo: { correlationId: 'correl_id', appName: 'app', version: '21.1.2' },
};

describe('[UNIT TEST] Autofill Handler.', () => {
  let input: HTMLInputElement;
  let hiddenInput: HTMLInputElement;
  let inputFieldAddEventListenerSpy: jasmine.Spy;
  let inputFieldSetValueSpy: jasmine.Spy;
  let inputFieldIsAutofillSpy: jasmine.Spy;
  let communicationSubscribeSpy: jasmine.Spy;
  let communicationSendSpy: jasmine.Spy;
  let eventHelperProcessExtractedValueFromEventSpy: jasmine.Spy;
  let instanceContextForInstanceIdSpy: jasmine.Spy;
  let loggerLogSpy: jasmine.Spy;

  beforeEach(() => {
    $('body').append($("<input></input><input id='hidden-card-detail'></input>"));
    input = $('input').get(0) as HTMLInputElement;
    hiddenInput = $('input').get(1) as HTMLInputElement;
    inputFieldAddEventListenerSpy = spyOn(InputField, 'addEventListener').and.stub();
    inputFieldSetValueSpy = spyOn(InputField, 'setValue').and.stub();
    inputFieldIsAutofillSpy = spyOn(InputField, 'isAutofill').and.returnValue(false);
    communicationSubscribeSpy = spyOn(ManagedCommunication, 'subscribe').and.stub();
    communicationSendSpy = spyOn(ManagedCommunication, 'send').and.stub();
    eventHelperProcessExtractedValueFromEventSpy = spyOn(eventHelper, 'processExtractedValueFromEvent').and.stub();
    instanceContextForInstanceIdSpy = spyOn(instanceContext, 'forInstanceId').and.stub();
    loggerLogSpy = spyOn(Logger, 'log').and.stub();
    spyOn(Utilities, 'constructLogDetails').and.returnValue(LOG_DETAILS);
    Object.defineProperty(document, 'documentMode', {
      value: undefined,
      writable: true,
    });
  });

  afterEach(() => {
    $('body').empty();
  });

  AUTOFILL_CONFIGS.forEach((config) => {
    it(
      `should register for input event and set autocomplete attribute ${config.hiddenCardDetailAutofillAttribute} `
        + 'on input',
      () => {
        setupAutofill(config.fieldType);

        expect(input.getAttribute('autocomplete')).toEqual(config.cardDetailAutofillAttribute);
        expect(inputFieldAddEventListenerSpy).toHaveBeenCalledWith(input, 'input', jasmine.any(Function));
      },
    );
  });

  AUTOFILL_CONFIGS.forEach((config) => {
    it(
      `should register for input event and set autocomplete attribute ${config.hiddenCardDetailAutofillAttribute} `
        + 'on hiddenInput',
      () => {
        setupAutofill(config.fieldType);

        expect(hiddenInput.getAttribute('autocomplete')).toEqual(config.hiddenCardDetailAutofillAttribute);
        expect(inputFieldAddEventListenerSpy).toHaveBeenCalledWith(hiddenInput, 'input', jasmine.any(Function));
      },
    );
  });

  AUTOFILL_CONFIGS.forEach((config) => {
    it(`should subscribe for autofill event from ${config.subscribeFrom}`, () => {
      setupAutofill(config.fieldType);

      for (const subscribeFrom of config.subscribeFrom) {
        expect(communicationSubscribeSpy).toHaveBeenCalledWith(
          InternalEvent.Autofill,
          GROUP,
          subscribeFrom,
          jasmine.any(Function),
        );
      }
    });
  });

  AUTOFILL_CONFIGS.forEach((config) => {
    it(
      `should send autofill event to ${MessageParticipant[config.sendTo[0]]} after input event triggered `
        + 'from hiddenInput',
      () => {
        inputFieldAddEventListenerSpy.and.callFake((element: HTMLInputElement, event: string, fn: Function) => {
          if (element === hiddenInput) {
            hiddenInput.value = CARD_NUMBER;
            fn();
          }
        });

        setupAutofill(config.fieldType);

        expect(communicationSendSpy).toHaveBeenCalledWith(InternalEvent.Autofill, GROUP, config.sendTo[0], CARD_NUMBER);
      },
    );
  });

  it('should send autofill event to expiry month and year after input event triggered from hiddenInput', () => {
    inputFieldAddEventListenerSpy.and.callFake((element: HTMLInputElement, event: string, fn: Function) => {
      if (element === hiddenInput) {
        hiddenInput.value = CARD_NUMBER;
        fn();
      }
    });

    setupAutofill(FieldType.CardNumber, false);

    expect(communicationSendSpy.calls.argsFor(0)).toEqual([
      InternalEvent.Autofill,
      GROUP,
      MessageParticipant.ExpiryMonth,
      CARD_NUMBER,
    ]);
    expect(communicationSendSpy.calls.argsFor(1)).toEqual([
      InternalEvent.Autofill,
      GROUP,
      MessageParticipant.ExpiryYear,
      CARD_NUMBER,
    ]);
  });

  it('should recreate hiddenInput with correct attributes after input event triggered from hiddenInput', () => {
    inputFieldAddEventListenerSpy.and.callFake((element: HTMLInputElement, event: string, fn: Function) => {
      if (element === hiddenInput) {
        fn();
      }
    });

    setupAutofill(FieldType.CardNumber);

    const inputElement = document.getElementById(HIDDEN_CARD_DETAIL_ELEMENT_ID) as HTMLInputElement;
    expect(inputElement.spellcheck).toEqual(false);
    expect(inputElement.tabIndex).toEqual(-1);
    expect(inputElement.getAttribute('autocomplete')).toEqual(EXPIRY_DATE_ATTRIBUTE);
    expect(inputElement.getAttribute('autocorrect')).toEqual('off');
    expect(inputElement.getAttribute('autocapitalize')).toEqual('none');
  });

  it('should register for input event after hiddenInput is recreated', () => {
    inputFieldAddEventListenerSpy.and.callFake((element: HTMLInputElement, event: string, fn: Function) => {
      if (element === hiddenInput) {
        fn();
      }
    });

    setupAutofill(FieldType.CardNumber);

    const args = inputFieldAddEventListenerSpy.calls.argsFor(2);
    expect(args[0]).not.toEqual(hiddenInput);
    expect(args[0]).toEqual(document.getElementById(HIDDEN_CARD_DETAIL_ELEMENT_ID));
    expect(args[1]).toEqual('input');
  });

  ['2025-02', '02/2025', '2/2025'].forEach((expiryDate) => {
    it('should format correctly expiry date and reset input field value on internal autofill event', () => {
      communicationSubscribeSpy.and.callFake(
        (event: InternalEvent, group: string, from: MessageParticipant, fn: Function) => {
          fn(expiryDate);
        },
      );

      setupAutofill(FieldType.ExpiryDate);

      expect(inputFieldSetValueSpy).toHaveBeenCalledWith(input, '');
      expect(eventHelperProcessExtractedValueFromEventSpy.calls.argsFor(0)[0]).toMatch(/(0)?225/);
    });
  });

  ['2025-02', '02/2025', '2/2025'].forEach((expiryDate) => {
    it('should format correctly expiry year and reset input field value on internal autofill event', () => {
      communicationSubscribeSpy.and.callFake(
        (event: InternalEvent, group: string, from: MessageParticipant, fn: Function) => {
          fn(expiryDate);
        },
      );

      setupAutofill(FieldType.ExpiryYear);

      expect(inputFieldSetValueSpy).toHaveBeenCalledWith(input, '');
      expect(eventHelperProcessExtractedValueFromEventSpy).toHaveBeenCalledWith('25');
    });
  });

  ['2025-02', '02/2025', '2/2025'].forEach((expiryDate) => {
    it('should format correctly expiry month and reset input field value on internal autofill event', () => {
      communicationSubscribeSpy.and.callFake(
        (event: InternalEvent, group: string, from: MessageParticipant, fn: Function) => {
          fn(expiryDate);
        },
      );

      setupAutofill(FieldType.ExpiryMonth);

      expect(inputFieldSetValueSpy).toHaveBeenCalledWith(input, '');
      expect(eventHelperProcessExtractedValueFromEventSpy.calls.argsFor(0)[0]).toMatch(/(0)?2/);
    });
  });

  it('should support autofill', () => {
    inputFieldIsAutofillSpy.and.returnValue(true);
    inputFieldAddEventListenerSpy.and.callFake((element: HTMLInputElement, event: string, fn: Function) => {
      if (element === input) {
        input.value = CARD_NUMBER;
        const inputEvent = document.createEvent('Event');
        fn(inputEvent);
      }
    });

    setupAutofill(FieldType.CardNumber);

    expect(eventHelperProcessExtractedValueFromEventSpy).toHaveBeenCalledWith(CARD_NUMBER);
    expect(loggerLogSpy).toHaveBeenCalledWith(LogMessage.createAutofillEvent(), LOG_DETAILS);
  });

  ['2030-07', '07/2030', '7/2030'].forEach((expiryDate) => {
    it('should format correctly expiry date and reset input field value on autofill event', () => {
      inputFieldIsAutofillSpy.and.returnValue(true);
      inputFieldAddEventListenerSpy.and.callFake((element: HTMLInputElement, event: string, fn: Function) => {
        if (element === input) {
          input.value = expiryDate;
          const inputEvent = document.createEvent('Event');
          fn(inputEvent);
        }
      });

      setupAutofill(FieldType.ExpiryDate);

      expect(inputFieldSetValueSpy).toHaveBeenCalledWith(input, '');
      expect(eventHelperProcessExtractedValueFromEventSpy.calls.argsFor(0)[0]).toMatch(/(0)?730/);
    });
  });

  ['2030', '30'].forEach((expiryYear) => {
    it('should format correctly expiry year and reset input field value on autofill event', () => {
      inputFieldIsAutofillSpy.and.returnValue(true);
      inputFieldAddEventListenerSpy.and.callFake((element: HTMLInputElement, event: string, fn: Function) => {
        if (element === input) {
          input.value = expiryYear;
          const inputEvent = document.createEvent('Event');
          fn(inputEvent);
        }
      });

      setupAutofill(FieldType.ExpiryYear);

      expect(inputFieldSetValueSpy).toHaveBeenCalledWith(input, '');
      expect(eventHelperProcessExtractedValueFromEventSpy).toHaveBeenCalledWith('30');
    });
  });

  ['7', '07'].forEach((expiryMonth) => {
    it('should format correctly expiry month and reset input field value on autofill event', () => {
      inputFieldIsAutofillSpy.and.returnValue(true);
      inputFieldAddEventListenerSpy.and.callFake((element: HTMLInputElement, event: string, fn: Function) => {
        if (element === input) {
          input.value = expiryMonth;
          const inputEvent = document.createEvent('Event');
          fn(inputEvent);
        }
      });

      setupAutofill(FieldType.ExpiryMonth);

      expect(inputFieldSetValueSpy).toHaveBeenCalledWith(input, '');
      expect(eventHelperProcessExtractedValueFromEventSpy.calls.argsFor(0)[0]).toMatch(/(0)?7/);
    });
  });

  function setupAutofill(fieldType: FieldType, hasExpiryDate = true): void {
    fieldInfo.type = fieldType;
    instanceContextForInstanceIdSpy.and.returnValue({ hasExpiryDate });
    autofillHandler.enableAutofill();
  }
});

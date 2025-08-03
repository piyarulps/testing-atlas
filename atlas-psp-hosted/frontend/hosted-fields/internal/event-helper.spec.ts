import { accessibilityHelper } from 'internal/accessibility-helper';
import { EventHelper } from 'internal/event-helper';
import { EventMessage } from 'common/messages/event';
import { ManagedCommunication } from 'common/managed-communication';
import { MessageParticipant } from 'common/message-participant';
import { RequestFactory } from 'internal/internal-handlers';
import {
  CardValidation,
  FormatterFactory,
  InputField,
  iosHelper,
  MessageCallback,
  PaymentInstrumentValidation,
} from 'hosted-utils';
import {
  dispatchBackspace,
  dispatchDelete,
  dispatchEnter,
  dispatchKeypressEvent,
  enterInputValue,
  getSelectionRange,
  moveCursor,
} from 'api-component-util/test-util';
import { FieldType, FieldTypeUtils } from 'common/field-type';
import { GROUP, SDKCommunication } from 'internal/sdk-communication';
import { InteractionEvent, InternalEvent } from 'common/event-type';

describe('[UNIT TEST] Event helper.', () => {
  let eventHelper: EventHelper;
  let input: HTMLInputElement;
  let communicationSendSpy: jasmine.Spy;
  let validateCvvSpy: jasmine.Spy;
  let validateCardNumberSpy: jasmine.Spy;
  let inputFieldPreventDefaultSpy: jasmine.Spy;
  let inputFieldAddEventListenerSpy: jasmine.Spy;
  let isDeviceIosSpy: jasmine.Spy;
  let registerForTouchStartEventSpy: jasmine.Spy;

  beforeEach(() => {
    $('body').append($('<input></input>'));
    input = $('input').get(0) as HTMLInputElement;
    communicationSendSpy = spyOn(SDKCommunication, 'send').and.stub();
    eventHelper = new EventHelper();
    validateCvvSpy = spyOn(PaymentInstrumentValidation, 'validateCvv').and.stub();
    validateCardNumberSpy = spyOn(PaymentInstrumentValidation, 'validateCardNumber').and.stub();
    inputFieldPreventDefaultSpy = spyOn(InputField, 'preventDefault').and.stub();
    spyOn(CardValidation, 'getCardBrandNameByCardNumber').and.returnValue('MasterCard');
    inputFieldAddEventListenerSpy = spyOn(InputField, 'addEventListener').and.callThrough();
    isDeviceIosSpy = spyOn(iosHelper, 'isDeviceIos').and.stub();
    spyOn(eventHelper, 'processExtractedValueFromEvent').and.callThrough();
    Object.defineProperty(document, 'documentMode', {
      value: undefined,
      writable: true,
    });

    spyOn(RequestFactory, 'getExpiryYear').and.returnValue('2019');
    spyOn(RequestFactory, 'getExpiryMonth').and.returnValue('11');
    registerForTouchStartEventSpy = spyOn(iosHelper, 'registerForTouchStartEvent').and.stub();
  });

  afterEach(() => {
    $('body').empty();
  });

  it('should send focus event message on input field focus', () => {
    eventHelper.init(FieldType.Cvv, '', false);
    eventHelper.focus();

    const expectedEventMessage = prepareEventMessage(InteractionEvent.Focus, undefined, true);
    expect(communicationSendSpy).toHaveBeenCalledWith(InteractionEvent.Focus, expectedEventMessage);
  });

  it('should send blur event message on input field blur', () => {
    eventHelper.init(FieldType.Cvv, '', false);
    eventHelper.blur();

    const expectedEventMessage = prepareEventMessage(InteractionEvent.Blur, undefined, true);
    expect(communicationSendSpy).toHaveBeenCalledWith(InteractionEvent.Blur, expectedEventMessage);
  });

  it('should call validateField and send field value change event message on added input', () => {
    validateCvvSpy.and.returnValue(false);
    eventHelper.init(FieldType.Cvv, '', false);

    enterInputValue(input, '3');

    expect(validateCvvSpy).toHaveBeenCalledWith('3', undefined);

    const expectedEventMessage = prepareEventMessage(InteractionEvent.FieldValueChange, undefined, false);
    expect(communicationSendSpy).toHaveBeenCalledWith(InteractionEvent.FieldValueChange, expectedEventMessage);
  });

  it('should send valid event message on valid input', () => {
    validateCvvSpy.and.returnValue(true);
    eventHelper.init(FieldType.Cvv, '', false);

    enterInputValue(input, '321');

    const expectedEventMessage = prepareEventMessage(InteractionEvent.Valid, undefined, false);
    expect(communicationSendSpy).toHaveBeenCalledWith(InteractionEvent.Valid, expectedEventMessage);
  });

  it('should send invalid event message on delete, which invalided input', () => {
    validateCvvSpy.and.returnValue(true);
    eventHelper.init(FieldType.Cvv, '', false);

    enterInputValue(input, '321');

    validateCvvSpy.and.returnValue(false);
    dispatchBackspace(input);

    const expectedEventMessage = prepareEventMessage(InteractionEvent.Invalid, undefined, false);
    const mostRecentCallArgs = communicationSendSpy.calls.mostRecent().args;
    expect(mostRecentCallArgs[0]).toBe(InteractionEvent.Invalid);
    expect(mostRecentCallArgs[1]).toEqual(expectedEventMessage);
  });

  it('should send card brand recognition event for card number field', () => {
    validateCardNumberSpy.and.returnValue(true);
    eventHelper.init(FieldType.CardNumber, '', false);

    enterInputValue(input, '5164619114624255');

    const expectedEventMessage = prepareEventMessage(InteractionEvent.CardBrandRecognition, 'MasterCard', false);
    expect(communicationSendSpy).toHaveBeenCalledWith(InteractionEvent.CardBrandRecognition, expectedEventMessage);
  });

  it('should apply valid class to card number field', () => {
    validateCardNumberSpy.and.returnValue(true);
    eventHelper.init(FieldType.CardNumber, '', false);

    enterInputValue(input, '5164619114624255');

    expect(input.getAttribute('class')).toBe('valid');
  });

  it('should apply invalid class to card number field', () => {
    validateCardNumberSpy.and.returnValue(false);
    eventHelper.init(FieldType.CardNumber, '', false);

    enterInputValue(input, '5164619114624255');

    expect(input.getAttribute('class')).toBe('invalid');
  });

  it('should toggle invalid accessibility label to cvv field on blur event', () => {
    eventHelper.init(FieldType.Cvv, '', false);
    const accessibilityHelperSpy = spyOn(accessibilityHelper, 'toggleInvalidLabel');

    eventHelper.blur();

    expect(accessibilityHelperSpy).toHaveBeenCalled();
  });

  it('should apply default invalid class to card number field', () => {
    eventHelper.init(FieldType.CardNumber, '', false);

    expect(input.getAttribute('class')).toBe('invalid');
  });

  it('should send submit event message on enter key on empty field', () => {
    eventHelper.init(FieldType.CardNumber, '', false);

    dispatchEnter(input);

    const expectedEventMessage = prepareEventMessage(InteractionEvent.Submit, undefined, true);
    expect(communicationSendSpy).toHaveBeenCalledWith(InteractionEvent.Submit, expectedEventMessage);
  });

  it('should send submit event message on enter key on non-empty field', () => {
    eventHelper.init(FieldType.Cvv, '', false);

    enterInputValue(input, '123');
    dispatchEnter(input);

    const expectedEventMessage = prepareEventMessage(InteractionEvent.Submit, undefined, false);
    expect(communicationSendSpy).toHaveBeenCalledWith(InteractionEvent.Submit, expectedEventMessage);
  });

  it('should call process format on cut and keyup event', () => {
    const formatter = FormatterFactory.newCardNumber('');
    const formatterProcessFormatSpy = spyOn(formatter, 'format').and.returnValue({
      value: '',
      offset: 0,
    });
    spyOn(FormatterFactory, 'newCardNumber').and.returnValue(formatter);
    const event = jasmine.createSpyObj('KeyboardEvent', ['preventDefault']);
    event.ctrlKey = true;
    event.keyCode = 88;
    eventHelper.init(FieldType.CardNumber, '', false);

    enterInputValue(input, '41');

    eventHelper.keyDown(event);
    expect(formatterProcessFormatSpy).not.toHaveBeenCalled();
    eventHelper.keyUp(event);
    expect(formatterProcessFormatSpy).toHaveBeenCalled();
  });

  it('should call process format on cut and blur event', () => {
    const formatter = FormatterFactory.newCardNumber('');
    const formatterProcessFormatSpy = spyOn(formatter, 'format').and.returnValue({
      value: '',
      offset: 0,
    });
    spyOn(FormatterFactory, 'newCardNumber').and.returnValue(formatter);
    const event = jasmine.createSpyObj('KeyboardEvent', ['preventDefault']);
    event.shiftKey = true;
    event.keyCode = 46;
    eventHelper.init(FieldType.CardNumber, '', false);

    enterInputValue(input, '41');

    eventHelper.keyDown(event);
    expect(formatterProcessFormatSpy).not.toHaveBeenCalled();
    eventHelper.blur();
    expect(formatterProcessFormatSpy).toHaveBeenCalled();
  });

  it('should process value from drop event', () => {
    const dropEvent = jasmine.createSpyObj('DragEvent', ['dataTransfer']);
    dropEvent.dataTransfer = {
      getData(): string {
        return '54xy12 z';
      },
    };
    eventHelper.init(FieldType.CardNumber, '', false);

    enterInputValue(input, '41');
    eventHelper.drop(dropEvent);

    expect(input.value).toBe('415412');
    expect(inputFieldPreventDefaultSpy).toHaveBeenCalled();
  });

  [89, 90].forEach((key) => {
    it('should call prevent default behavior when undo or redo event is trigger', () => {
      const event = jasmine.createSpyObj('KeyboardEvent', ['preventDefault']);
      event.ctrlKey = true;
      event.keyCode = key;
      eventHelper.init(FieldType.CardNumber, '', false);

      expect(inputFieldPreventDefaultSpy).not.toHaveBeenCalled();
      eventHelper.keyDown(event);
      expect(inputFieldPreventDefaultSpy).toHaveBeenCalledWith(event);
    });
  });

  it('should create fake element and register for mouseleave event if device is ios', () => {
    isDeviceIosSpy.and.returnValue(true);
    const createElementSpy = spyOn(document, 'createElement').and.callThrough();
    const insertBeforeSpy = spyOn(document.body, 'insertBefore');

    eventHelper.init(FieldType.CardNumber, '', false);

    expect(createElementSpy).toHaveBeenCalledWith('button');
    const createdButton = (insertBeforeSpy.calls.mostRecent().args[0] as HTMLButtonElement);
    expect(createdButton.id).toBe('hiddenButton');
    expect(createdButton.type).toBe('button');
    expect(createdButton.getAttribute('aria-hidden')).toBe('true');
    expect(createdButton.style.height).toBe('0px');
    expect(createdButton.style.width).toBe('0px');
    expect(createdButton.style.opacity).toBe('0');
    expect(createdButton.style.padding).toBe('0px');
    expect(createdButton.style.position).toBe('absolute');
    expect(createdButton.style.left).toBe('-200%');
    expect(createdButton.style.top).toBe('0px');

    expect(insertBeforeSpy.calls.mostRecent().args[1]).toBe(input);
    expect(inputFieldAddEventListenerSpy).toHaveBeenCalledWith(input, 'mouseleave', jasmine.any(Function));
  });

  it('should register for touchstart if device is using ios', () => {
    isDeviceIosSpy.and.returnValue(true);

    eventHelper.init(FieldType.CardNumber, '', false);

    expect(registerForTouchStartEventSpy).toHaveBeenCalled();
  });

  [FieldType.CardNumber, FieldType.ExpiryDate, FieldType.ExpiryMonth, FieldType.ExpiryYear].forEach((fieldtype) => {
    it(`should not send valid event message if optional is true and field is ${FieldTypeUtils.humanize(
      fieldtype,
    )}`, () => {
      eventHelper.init(fieldtype, '', true);

      expect(communicationSendSpy).not.toHaveBeenCalled();
    });
  });

  it('should send valid event message if optional is true and field is cvv', () => {
    validateCvvSpy.and.returnValue(false);

    eventHelper.init(FieldType.Cvv, '', true);
    enterInputValue(input, '3');
    dispatchBackspace(input);
    const validEventMessage = prepareEventMessage(InteractionEvent.Valid, undefined, true);
    const invalidEventMessage = prepareEventMessage(InteractionEvent.Invalid, undefined, false);
    const communicationSendCalls = communicationSendSpy.calls.allArgs();

    expect(communicationSendCalls[0]).toEqual([InteractionEvent.Valid, validEventMessage]);
    expect(communicationSendCalls[2]).toEqual([InteractionEvent.Invalid, invalidEventMessage]);
    expect(communicationSendCalls[4]).toEqual([InteractionEvent.Valid, validEventMessage]);
    expect(communicationSendCalls.length).toEqual(5);
  });

  it('should add 0 prefix and send valid event message on expiry month field blur and value 1', () => {
    const managedCommunicationSend = spyOn(ManagedCommunication, 'send');
    const validEventMessage = prepareEventMessage(InteractionEvent.Valid, undefined, false);
    eventHelper.init(FieldType.ExpiryMonth, '', false);
    enterInputValue(input, '1');

    eventHelper.blur();

    expect(input.value).toBe('01');
    expect(communicationSendSpy.calls.argsFor(1)).toEqual([InteractionEvent.Valid, validEventMessage]);
    expect(managedCommunicationSend.calls.argsFor(1)).toEqual([
      InternalEvent.TriggerValidateFieldState,
      GROUP,
      MessageParticipant.ExpiryYear,
      true,
    ]);
  });

  describe('Card number separator;', () => {
    it('should insert separator if present and the fifth digit of the card number is entered', () => {
      eventHelper.init(FieldType.CardNumber, '-', false);

      enterInputValue(input, '11112');

      expect(input.value).toBe('1111-2');
    });

    it('should remove separator if the fifth digit from card number is removed', () => {
      eventHelper.init(FieldType.CardNumber, '-', false);

      enterInputValue(input, '11112');
      dispatchBackspace(input);

      expect(input.value).toBe('1111');
    });

    it('should not insert separator if 3 digits are entered for card number', () => {
      eventHelper.init(FieldType.CardNumber, '-', false);

      enterInputValue(input, '333');

      expect(input.value).toBe('333');
    });
  });

  describe('Expiry date separator;', () => {
    it('should insert separator and prepend 0 if digit greater than 1 is entered', () => {
      eventHelper.init(FieldType.ExpiryDate, '', false);

      enterInputValue(input, '2');

      expect(input.value).toBe('02 / ');
    });

    it('should not insert separator if month and separator already present', () => {
      eventHelper.init(FieldType.ExpiryDate, '', false);

      enterInputValue(input, '12 / ');
      dispatchKeypressEvent(input, '/');

      expect(input.value).toBe('12 / ');
    });

    it('should delete whole separator if no year and month is not valid', () => {
      eventHelper.init(FieldType.ExpiryDate, '', false);

      enterInputValue(input, '12 / ');
      moveCursor(input, 2);
      dispatchBackspace(input);

      expect(input.value).toBe('1');
    });

    it('should move cursor to previous separator symbol if separator is being deleted and year is correct', () => {
      eventHelper.init(FieldType.ExpiryDate, '', false);

      enterInputValue(input, '12 / 12');
      moveCursor(input, 5);
      dispatchBackspace(input);

      expect(input.value).toBe('12 / 12');
      const selection = getSelectionRange(input);
      expect(selection.begin).toBe(2);
      expect(selection.end).toBe(2);
    });

    it('should disregard delete keypress if pressed in separator', () => {
      eventHelper.init(FieldType.ExpiryDate, '', false);

      enterInputValue(input, '12 / 12');
      moveCursor(input, 2);
      dispatchDelete(input);

      expect(input.value).toBe('12 / 12');
      const selection = getSelectionRange(input);
      expect(selection.begin).toBe(2);
      expect(selection.end).toBe(2);
    });
  });

  describe('Expiry month and year formatting;', () => {
    it('should prepend 0 if digit greater than 1 is entered for month', () => {
      eventHelper.init(FieldType.ExpiryMonth, '', false);

      enterInputValue(input, '2');

      expect(input.value).toBe('02');
    });

    it('should prepend 0 if first digit is 1 and second is greater than 2 for month', () => {
      eventHelper.init(FieldType.ExpiryMonth, '', false);

      enterInputValue(input, '13');

      expect(input.value).toBe('01');
    });

    it('should remove additional characters from month if input value length exceeds 2', () => {
      eventHelper.init(FieldType.ExpiryMonth, '', false);

      enterInputValue(input, '122');

      expect(input.value).toBe('12');
    });

    it('should remove additional characters from year if input value length exceeds 2', () => {
      eventHelper.init(FieldType.ExpiryYear, '', false);

      enterInputValue(input, '122');

      expect(input.value).toBe('12');
    });
  });

  describe('Expiry month and year emit validation message;', () => {
    let managedCommunicationSend: jasmine.Spy;
    beforeEach(() => {
      managedCommunicationSend = spyOn(ManagedCommunication, 'send');
    });

    it('should set year as invalid', () => {
      spyOn(PaymentInstrumentValidation, 'validateExpiryYear').and.returnValue(false);
      eventHelper.init(FieldType.ExpiryYear, '', false);
      enterInputValue(input, '11');

      expect(input.value).toBe('11');

      const communicationSendCalls = communicationSendSpy.calls.allArgs();
      expect(communicationSendCalls.length).toBe(3);
      const valueChangedEventMessage = prepareEventMessage(InteractionEvent.FieldValueChange, undefined, false);
      const invalidEventMessage = prepareEventMessage(InteractionEvent.Invalid, undefined, false);
      expect(communicationSendCalls[0]).toEqual([InteractionEvent.FieldValueChange, valueChangedEventMessage]);
      expect(communicationSendCalls[1]).toEqual([InteractionEvent.FieldValueChange, valueChangedEventMessage]);
      expect(communicationSendCalls[2]).toEqual([InteractionEvent.Invalid, invalidEventMessage]);

      expect(managedCommunicationSend).toHaveBeenCalledWith(
        InternalEvent.TriggerValidateFieldState,
        GROUP,
        MessageParticipant.ExpiryMonth,
        false,
      );
    });

    it('should set year as valid', () => {
      spyOn(PaymentInstrumentValidation, 'validateExpiryYear').and.callFake(
        (expiryYear: string) =>
          expiryYear === '11',
      );
      eventHelper.init(FieldType.ExpiryYear, '', false);
      enterInputValue(input, '11');

      expect(input.value).toBe('11');

      const communicationSendCalls = communicationSendSpy.calls.allArgs();
      expect(communicationSendCalls.length).toBe(3);
      const valueChangedEventMessage = prepareEventMessage(InteractionEvent.FieldValueChange, undefined, false);
      expect(communicationSendCalls[0]).toEqual([InteractionEvent.FieldValueChange, valueChangedEventMessage]);
      expect(communicationSendCalls[1]).toEqual([InteractionEvent.FieldValueChange, valueChangedEventMessage]);

      const validEventMessage = prepareEventMessage(InteractionEvent.Valid, undefined, false);
      expect(communicationSendCalls[2]).toEqual([InteractionEvent.Valid, validEventMessage]);

      expect(managedCommunicationSend).toHaveBeenCalledWith(
        InternalEvent.TriggerValidateFieldState,
        GROUP,
        MessageParticipant.ExpiryMonth,
        true,
      );
    });

    it('should set month as invalid', () => {
      spyOn(PaymentInstrumentValidation, 'validateExpiryMonth').and.returnValue(false);
      eventHelper.init(FieldType.ExpiryMonth, '', false);
      enterInputValue(input, '10');

      expect(input.value).toBe('10');

      const communicationSendCalls = communicationSendSpy.calls.allArgs();
      expect(communicationSendCalls.length).toBe(3);
      const valueChangedEventMessage = prepareEventMessage(InteractionEvent.FieldValueChange, undefined, false);
      const invalidEventMessage = prepareEventMessage(InteractionEvent.Invalid, undefined, false);
      expect(communicationSendCalls[0]).toEqual([InteractionEvent.FieldValueChange, valueChangedEventMessage]);
      expect(communicationSendCalls[1]).toEqual([InteractionEvent.FieldValueChange, valueChangedEventMessage]);
      expect(communicationSendCalls[2]).toEqual([InteractionEvent.Invalid, invalidEventMessage]);

      expect(managedCommunicationSend).toHaveBeenCalledWith(
        InternalEvent.TriggerValidateFieldState,
        GROUP,
        MessageParticipant.ExpiryYear,
        false,
      );
    });

    it('should set month as valid', () => {
      spyOn(PaymentInstrumentValidation, 'validateExpiryMonth').and.callFake((month: string) =>
        month === '10');
      eventHelper.init(FieldType.ExpiryMonth, '', false);
      enterInputValue(input, '10');

      expect(input.value).toBe('10');

      const communicationSendCalls = communicationSendSpy.calls.allArgs();
      expect(communicationSendCalls.length).toBe(3);
      const valueChangedEventMessage = prepareEventMessage(InteractionEvent.FieldValueChange, undefined, false);
      expect(communicationSendCalls[0]).toEqual([InteractionEvent.FieldValueChange, valueChangedEventMessage]);
      expect(communicationSendCalls[1]).toEqual([InteractionEvent.FieldValueChange, valueChangedEventMessage]);

      const validEventMessage = prepareEventMessage(InteractionEvent.Valid, undefined, false);
      expect(communicationSendCalls[2]).toEqual([InteractionEvent.Valid, validEventMessage]);

      expect(managedCommunicationSend).toHaveBeenCalledWith(
        InternalEvent.TriggerValidateFieldState,
        GROUP,
        MessageParticipant.ExpiryYear,
        true,
      );
    });

    [
      { fieldType: FieldType.ExpiryMonth, fromParticipant: MessageParticipant.ExpiryYear },
      { fieldType: FieldType.ExpiryYear, fromParticipant: MessageParticipant.ExpiryMonth },
    ].forEach((testCase) => {
      it(`${FieldTypeUtils.humanize(
        testCase.fieldType,
      )} - should register for 'TriggerValidateFieldState' on init`, (done: DoneFn) => {
        spyOn(SDKCommunication, 'on').and.callFake((event: InternalEvent, callback: MessageCallback) => {
          callback(undefined);
        });

        spyOn(ManagedCommunication, 'subscribe').and.callFake(
          (event: InternalEvent, group: string, participant: MessageParticipant, callback: MessageCallback) => {
            expect(event).toBe(InternalEvent.TriggerValidateFieldState);
            expect(group).toBe(GROUP);
            expect(participant).toBe(testCase.fromParticipant);
            expect(typeof callback).toBe('function');
            done();
          },
        );

        eventHelper.init(testCase.fieldType, '', false);
      });
    });

    [FieldType.ExpiryDate, FieldType.CardNumber, FieldType.Cvv].forEach((field) => {
      it(`${FieldTypeUtils.humanize(field)} - should register for 'TriggerValidateFieldState' on init`, () => {
        spyOn(SDKCommunication, 'on').and.callFake(() => {
          fail('should not register for all fields ready.');
        });

        spyOn(ManagedCommunication, 'subscribe').and.callFake((event: InternalEvent) => {
          if (event === InternalEvent.TriggerValidateFieldState) {
            fail("should not register for 'TriggerValidateFieldState'.");
          }
        });

        eventHelper.init(field, '', false);
      });
    });
  });

  describe('Expiry date emit validation message;', () => {
    it('should set date as invalid', () => {
      spyOn(PaymentInstrumentValidation, 'validateExpiryDate').and.returnValue(false);
      eventHelper.init(FieldType.ExpiryDate, '', false);
      enterInputValue(input, '1111');

      expect(input.value).toBe('11 / 11');

      const communicationSendCalls = communicationSendSpy.calls.allArgs();
      expect(communicationSendCalls.length).toBe(5);
      const valueChangedEventMessage = prepareEventMessage(InteractionEvent.FieldValueChange, undefined, false);
      const invalidEventMessage = prepareEventMessage(InteractionEvent.Invalid, undefined, false);
      expect(communicationSendCalls[0]).toEqual([InteractionEvent.FieldValueChange, valueChangedEventMessage]);
      expect(communicationSendCalls[1]).toEqual([InteractionEvent.FieldValueChange, valueChangedEventMessage]);
      expect(communicationSendCalls[2]).toEqual([InteractionEvent.FieldValueChange, valueChangedEventMessage]);
      expect(communicationSendCalls[3]).toEqual([InteractionEvent.FieldValueChange, valueChangedEventMessage]);
      expect(communicationSendCalls[4]).toEqual([InteractionEvent.Invalid, invalidEventMessage]);
    });

    it('should set date as valid', () => {
      spyOn(PaymentInstrumentValidation, 'validateExpiryDate').and.callFake(
        (expiryDate: string) =>
          expiryDate === '11 / 11',
      );
      eventHelper.init(FieldType.ExpiryDate, '', false);
      enterInputValue(input, '1111');

      expect(input.value).toBe('11 / 11');

      const communicationSendCalls = communicationSendSpy.calls.allArgs();
      expect(communicationSendCalls.length).toBe(5);
      const valueChangedEventMessage = prepareEventMessage(InteractionEvent.FieldValueChange, undefined, false);
      expect(communicationSendCalls[0]).toEqual([InteractionEvent.FieldValueChange, valueChangedEventMessage]);
      expect(communicationSendCalls[1]).toEqual([InteractionEvent.FieldValueChange, valueChangedEventMessage]);
      expect(communicationSendCalls[2]).toEqual([InteractionEvent.FieldValueChange, valueChangedEventMessage]);
      expect(communicationSendCalls[3]).toEqual([InteractionEvent.FieldValueChange, valueChangedEventMessage]);

      const validEventMessage = prepareEventMessage(InteractionEvent.Valid, undefined, false);
      expect(communicationSendCalls[4]).toEqual([InteractionEvent.Valid, validEventMessage]);
    });
  });

  it('should register for mouseup event and manually focus the input without sending SDK events for ios', (done: DoneFn) => {
    isDeviceIosSpy.and.returnValue(true);

    eventHelper.init(FieldType.CardNumber, '', false);

    const hiddenButton = document.body.querySelector('#hiddenButton');

    hiddenButton.addEventListener('focus', () => {
      expect(communicationSendSpy).not.toHaveBeenCalled();
      expect(inputFieldAddEventListenerSpy).toHaveBeenCalledWith(input, 'mouseup', jasmine.any(Function));
      done();
    });

    input.dispatchEvent(mockMouseupEvent());
  });
});

function prepareEventMessage(type: InteractionEvent, cardBrand: string, isEmpty: boolean): EventMessage {
  const expectedEventMessage = new EventMessage();
  expectedEventMessage.type = type;
  expectedEventMessage.cardBrand = cardBrand;
  expectedEventMessage.isEmpty = isEmpty;
  return expectedEventMessage;
}

function mockMouseupEvent(): Event {
  let event: Event;
  if (typeof Event === 'function') {
    event = new Event('mouseup');
  } else {
    event = document.createEvent('Event');
    event.initEvent('mouseup', true, true);
  }
  return event;
}

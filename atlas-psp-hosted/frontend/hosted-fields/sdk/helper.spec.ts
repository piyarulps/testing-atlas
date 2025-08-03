import * as Logger from 'sdk/logger';
import * as Utilities from 'common/utilities';
import { CardValidationPatternsStorage } from 'sdk/card-validation-patterns-storage';
import { ConfigurationMessage } from 'common/messages/configuration';
import { EventMessage } from 'common/messages/event';
import { FieldType } from 'common/field-type';
import { HostedFieldElement } from 'sdk/hosted-field-element';
import { HostedFieldsHelper } from 'sdk/helper';
import { instanceContext } from 'common/instance-context';
import { instances } from 'sdk/instances';
import { MessageParticipant } from 'common/message-participant';
import { StorageManager } from 'sdk/card-validation-patterns-storage-manager';
import { TokenizationRequestMessage } from 'common/messages/tokenization-request';
import { TokenizationResultMessage } from 'common/messages/tokenization-result';
import { createContainers, createSpiedContainer, matchErrorResponse } from 'sdk/spec-util.spec';
import { Details, TokenizationHelper } from 'sdk/tokenization/tokenization-helper';
import { HostedError, HostedErrorEntity } from 'hosted-utils';
import {
  HostedFieldsOptionsWrapper,
  FIELD_CONTAINER_ATTRIBUTE as PAYSAFE_ATTRIBUTE,
} from 'sdk/options/setup-options-wrapper';
import { InteractionEvent, InternalEvent } from 'common/event-type';
import { ManagedCommunication, MessageCallback } from 'common/managed-communication';

const INSTANCE_ID = '123';

describe('[UNIT TEST] Iframes creation after successful validation.', () => {
  const EXPECTED_LIVE_URL = 'live url/';
  const API_KEY = 'sample_api_key';
  const ASSET_URL = 'live url/';

  let helper: HostedFieldsHelper;
  const optionsWrapperDefault = new HostedFieldsOptionsWrapper({});
  let communicationOnSpy: jasmine.Spy;
  let communicationSubscribeSpy: jasmine.Spy;

  beforeEach(() => {
    helper = new HostedFieldsHelper(INSTANCE_ID);
    communicationOnSpy = spyOn(ManagedCommunication, 'on').and.stub();
    communicationSubscribeSpy = spyOn(ManagedCommunication, 'subscribe').and.stub();
    spyOn(ManagedCommunication, 'send').and.stub();
    const storage = new CardValidationPatternsStorage();
    spyOn(StorageManager, 'instance').and.returnValue(storage);
    spyOn(storage, 'obtain').and.stub();
    spyOn(instanceContext, 'forInstanceId').and.returnValue({
      apiKey: API_KEY,
      environmentUrl: EXPECTED_LIVE_URL,
      assetUrl: ASSET_URL,
      hasExpiryDate: false,
    });
  });

  afterEach(() => {
    $('body').empty();
    instances.clear();
  });

  it('should create 3 iframes given no configuration and 3 containers', () => {
    const cardNumberAppendChildSpy = createSpiedContainer(PAYSAFE_ATTRIBUTE, 'card-number').and.stub();
    const cvvAppendChildSpy = createSpiedContainer(PAYSAFE_ATTRIBUTE, 'cvv').and.stub();
    const expiryDateAppendChildSpy = createSpiedContainer(PAYSAFE_ATTRIBUTE, 'expiry-date').and.stub();
    mockIframeCreation();

    helper.createIframes(optionsWrapperDefault, () => { /* empty function */ });

    expect(cardNumberAppendChildSpy).toHaveBeenCalledTimes(1);
    expect(cvvAppendChildSpy).toHaveBeenCalledTimes(1);
    expect(expiryDateAppendChildSpy).toHaveBeenCalledTimes(1);

    expect(communicationOnSpy.calls.count()).toEqual(3);
  });

  it('should create 4 iframes given no configuration and 4 containers', () => {
    const cardNumberAppendChildSpy = createSpiedContainer(PAYSAFE_ATTRIBUTE, 'card-number').and.stub();
    const cvvAppendChildSpy = createSpiedContainer(PAYSAFE_ATTRIBUTE, 'cvv').and.stub();
    const expiryMonthAppendChildSpy = createSpiedContainer(PAYSAFE_ATTRIBUTE, 'expiry-month').and.stub();
    const expiryYearAppendChildSpy = createSpiedContainer(PAYSAFE_ATTRIBUTE, 'expiry-year').and.stub();
    mockIframeCreation();

    helper.createIframes(optionsWrapperDefault, () => { /* empty function */ });

    expect(cardNumberAppendChildSpy).toHaveBeenCalledTimes(1);
    expect(cvvAppendChildSpy).toHaveBeenCalledTimes(1);
    expect(expiryMonthAppendChildSpy).toHaveBeenCalledTimes(1);
    expect(expiryYearAppendChildSpy).toHaveBeenCalledTimes(1);

    expect(communicationOnSpy.calls.count()).toEqual(4);
  });

  it('should create 3 iframes given configuration with 3 fields', () => {
    const cardNumberAppendChildSpy = createSpiedContainer('class', 'card-number').and.stub();
    const cvvAppendChildSpy = createSpiedContainer('class', 'cvv').and.stub();
    const expiryDateAppendChildSpy = createSpiedContainer('class', 'expiry-date').and.stub();
    mockIframeCreation();

    const optionsWrapper = new HostedFieldsOptionsWrapper({
      fields: {
        cardNumber: {
          selector: '.card-number',
        },
        cvv: {
          selector: '.cvv',
        },
        expiryDate: {
          selector: '.expiry-date',
        },
      },
    });

    helper.createIframes(optionsWrapper, () => { /* empty function */ });

    expect(cardNumberAppendChildSpy).toHaveBeenCalledTimes(1);
    expect(cvvAppendChildSpy).toHaveBeenCalledTimes(1);
    expect(expiryDateAppendChildSpy).toHaveBeenCalledTimes(1);

    expect(communicationOnSpy.calls.count()).toEqual(3);
  });

  it('should create 4 iframes given configuration with 4 fields', () => {
    const cardNumberAppendChildSpy = createSpiedContainer('class', 'card-number').and.stub();
    const cvvAppendChildSpy = createSpiedContainer('class', 'cvv').and.stub();
    const expiryMonthAppendChildSpy = createSpiedContainer('class', 'expiry-month').and.stub();
    const expiryYearAppendChildSpy = createSpiedContainer('class', 'expiry-year').and.stub();
    mockIframeCreation();

    const optionsWrapper = new HostedFieldsOptionsWrapper({
      fields: {
        cardNumber: {
          selector: '.card-number',
        },
        cvv: {
          selector: '.cvv',
        },
        expiryMonth: {
          selector: '.expiry-month',
        },
        expiryYear: {
          selector: '.expiry-year',
        },
      },
    });

    helper.createIframes(optionsWrapper, () => { /* empty function */ });

    expect(cardNumberAppendChildSpy).toHaveBeenCalledTimes(1);
    expect(cvvAppendChildSpy).toHaveBeenCalledTimes(1);
    expect(expiryMonthAppendChildSpy).toHaveBeenCalledTimes(1);
    expect(expiryYearAppendChildSpy).toHaveBeenCalledTimes(1);

    expect(communicationOnSpy.calls.count()).toEqual(4);
  });

  it('should create transparent iframes with no border and 100% width and height', () => {
    let cvvIframe: any;
    createSpiedContainer(PAYSAFE_ATTRIBUTE, 'cvv').and.callFake((element: HTMLIFrameElement) => {
      cvvIframe = element;
    });
    mockIframeCreation();

    helper.createIframes(optionsWrapperDefault, () => { /* empty function */ });

    expect(cvvIframe.style.width).toEqual('100%');
    expect(cvvIframe.style.height).toEqual('100%');
    expect(cvvIframe.style.borderWidth).toEqual('0px');
    expect(cvvIframe.allowTransparency).toEqual('true');
    expect(cvvIframe.frameBorder).toEqual('0');
    expect(cvvIframe.scrolling).toEqual('no');
    expect(cvvIframe.title).toEqual('secured');
    expect(communicationOnSpy.calls.count()).toEqual(1);
  });

  it('should send configuration message on frame ready', (done: DoneFn) => {
    createSpiedContainer('class', 'card-number').and.stub();
    mockIframeCreation();
    const optionsWrapper = new HostedFieldsOptionsWrapper({
      environment: 'LIVE',
      fields: {
        cardNumber: {
          selector: '.card-number',
          placeholder: 'ex: 4111-1111-1111-1111',
          separator: '-',
        },
      },
    });

    communicationOnSpy.and.callFake(
      (eventType: InternalEvent, id: string, participant: MessageParticipant, frameReadyCallback: MessageCallback) => {
        if (eventType === InternalEvent.FrameReady) {
          expect(id).toEqual(helper.id);
          expect(participant).toEqual(MessageParticipant.CardNumber);
          expect(frameReadyCallback).toEqual(jasmine.any(Function));
          frameReadyCallback(null, (message: ConfigurationMessage) => {
            expect(message.instanceId).toEqual(helper.id);
            expect(message.fieldType).toEqual(FieldType.CardNumber);
            expect(message.placeholder).toEqual('ex: 4111-1111-1111-1111');
            expect(message.accessibilityLabel).toEqual('ex: 4111-1111-1111-1111');
            expect(message.separator).toEqual('-');
            expect(message.instanceConfiguration.apiKey).toEqual(API_KEY);
            expect(message.instanceConfiguration.environmentUrl).toEqual(EXPECTED_LIVE_URL);
            expect(message.instanceConfiguration.assetUrl).toEqual(EXPECTED_LIVE_URL);
            done();
          });
        }
      },
    );

    helper.createIframes(optionsWrapper, () => { /* empty function */ });
  });

  it('should notify callback on all frames ready', (done: DoneFn) => {
    createSpiedContainer(PAYSAFE_ATTRIBUTE, 'card-number').and.stub();
    createSpiedContainer(PAYSAFE_ATTRIBUTE, 'cvv').and.stub();
    createSpiedContainer(PAYSAFE_ATTRIBUTE, 'expiry-date').and.stub();
    mockIframeCreation();

    communicationOnSpy.and.callFake(
      (eventType: InternalEvent, id: string, participant: MessageParticipant, callback: MessageCallback) => {
        expect(callback).toEqual(jasmine.any(Function));
        callback(undefined, (replyMessage: ConfigurationMessage, configCallback: MessageCallback) => {
          configCallback(undefined);
        });
      },
    );

    helper.createIframes(optionsWrapperDefault, () => {
      done();
    });
  });

  it('should register listeners for field when it is ready', () => {
    createSpiedContainer(PAYSAFE_ATTRIBUTE, 'card-number').and.stub();
    createSpiedContainer(PAYSAFE_ATTRIBUTE, 'cvv').and.stub();
    createSpiedContainer(PAYSAFE_ATTRIBUTE, 'expiry-date').and.stub();
    mockIframeCreation();

    communicationOnSpy.and.callFake(
      (eventType: InternalEvent, id: string, participant: MessageParticipant, callback: MessageCallback) => {
        expect(callback).toEqual(jasmine.any(Function));
        callback(undefined, () => { /* empty function */ });
      },
    );

    const expectedTypes = [
      InteractionEvent.Focus,
      InteractionEvent.Blur,
      InteractionEvent.FieldValueChange,
      InteractionEvent.Valid,
      InteractionEvent.Invalid,
      InteractionEvent.InvalidCharacter,
      InteractionEvent.CardBrandRecognition,
      InteractionEvent.Submit,
    ];
    communicationSubscribeSpy.and.callFake(
      (eventType: InteractionEvent, id: string, participant: MessageParticipant, callback: MessageCallback) => {
        if (participant === MessageParticipant.Cvv && eventType > 99) {
          expect(expectedTypes).toContain(eventType);
          expect(id).toEqual(INSTANCE_ID);
          expect(callback).toEqual(jasmine.any(Function));
          const typeIndex = expectedTypes.indexOf(eventType);
          expect(typeIndex).not.toEqual(
            -1,
            `Event type ${eventType} is not present in expected types ${expectedTypes}`,
          );
          expectedTypes.splice(typeIndex, 1);
        }
      },
    );

    helper.createIframes(optionsWrapperDefault, () => { /* empty function */ });
    expect(expectedTypes.length).toBe(0);
    expect(communicationOnSpy).toHaveBeenCalledTimes(3); // for each field - FrameReady
    expect(communicationSubscribeSpy).toHaveBeenCalledTimes(3 * 9); // for each field - all the expected types
  });

  it('should notify registered listeners on interaction event from iframe', (done: DoneFn) => {
    createSpiedContainer(PAYSAFE_ATTRIBUTE, 'card-number').and.stub();
    createSpiedContainer(PAYSAFE_ATTRIBUTE, 'cvv').and.stub();
    createSpiedContainer(PAYSAFE_ATTRIBUTE, 'expiry-date').and.stub();
    mockIframeCreation();

    communicationOnSpy.and.callFake(
      (eventType: InternalEvent, id: string, participant: MessageParticipant, callback: MessageCallback) => {
        expect(callback).toEqual(jasmine.any(Function));
        callback(undefined, () => { /* empty function */ });
      },
    );

    let handleInteractionEventFunction: Function;
    communicationSubscribeSpy.and.callFake(
      (eventType: InteractionEvent, id: string, participant: MessageParticipant, callback: MessageCallback) => {
        if (participant === MessageParticipant.Cvv && eventType === InteractionEvent.FieldValueChange) {
          handleInteractionEventFunction = callback;
          communicationSubscribeSpy.and.stub();
        }
      },
    );

    helper.createIframes(optionsWrapperDefault, () => { /* empty function */ });

    const msg = new EventMessage();
    msg.isEmpty = false;
    msg.type = InteractionEvent.FieldValueChange;

    helper.subscribe(
      InteractionEvent.FieldValueChange,
      (message: any) => {
        expect(message).toBe(msg);
        done();
      },
      FieldType.Cvv,
    );

    const failCallback = (): void =>
      fail();
    helper.subscribe(InteractionEvent.Blur, failCallback, FieldType.Cvv);
    helper.subscribe(InteractionEvent.Valid, failCallback, FieldType.Cvv);

    handleInteractionEventFunction.call(helper, msg);
  });

  it('should update correctly fieldState when there is a new interaction event from the field', () => {
    createSpiedContainer(PAYSAFE_ATTRIBUTE, 'card-number').and.stub();
    mockIframeCreation();

    helper.createIframes(optionsWrapperDefault, () => { /* empty function */ });

    const callArgs = communicationOnSpy.calls.argsFor(0);
    const fn: MessageCallback = callArgs[3];
    fn(undefined, () => { /* empty function */ });
    expect(communicationSubscribeSpy.calls.count()).toEqual(9);
    const { instanceState } = helper;
    for (let i = 0; i < communicationSubscribeSpy.calls.count(); ++i) {
      const subscribeArgs = communicationSubscribeSpy.calls.argsFor(i);
      const type: InteractionEvent = subscribeArgs[0];
      if (type > 99) {
        const callback: MessageCallback = subscribeArgs[3];
        const message = new EventMessage();
        message.isEmpty = !instanceState.forField(FieldType.CardNumber).isEmpty;
        message.type = type;
        callback(message);
        expect(instanceState.forField(FieldType.CardNumber).isEmpty).toEqual(message.isEmpty);
        expect(instanceState.forField(FieldType.CardNumber).isValid).toEqual(InteractionEvent.Valid === type);
      }
    }
  });

  it('should set timeout to the one returned from the optionsWrapper to check if the iframes are ready', (done: DoneFn) => {
    const optionsWrapper = new HostedFieldsOptionsWrapper({});
    const initTimeout = 1234;
    const getInitializationTimeoutSpy = spyOn(optionsWrapper, 'getInitializationTimeout').and.returnValue(initTimeout);

    spyOn(Utilities, 'setTimeout').and.callFake((handler: Function, timeout: number) => {
      expect(handler).toEqual(jasmine.any(Function));
      expect(timeout).toEqual(initTimeout);
      expect(getInitializationTimeoutSpy).toHaveBeenCalledTimes(1);
      done();
    });

    helper.createIframes(optionsWrapper, () => { /* empty function */ });
  });

  it('should send optional cvv parameter in the configuration message on frame ready', (done: DoneFn) => {
    createSpiedContainer(PAYSAFE_ATTRIBUTE, 'cvv').and.stub();
    mockIframeCreation();
    const getOptionalCvvSpy = spyOn(optionsWrapperDefault, 'getOptionalCvv').and.returnValue(true);

    communicationOnSpy.and.callFake(
      (eventType: InternalEvent, id: string, participant: MessageParticipant, frameReadyCallback: MessageCallback) => {
        if (eventType === InternalEvent.FrameReady) {
          expect(id).toEqual(helper.id);
          expect(participant).toEqual(MessageParticipant.Cvv);
          expect(frameReadyCallback).toEqual(jasmine.any(Function));
          frameReadyCallback(null, (message: ConfigurationMessage) => {
            expect(message.optionalCvv).toBe(true);
            expect(getOptionalCvvSpy).toHaveBeenCalledTimes(1);
            done();
          });
        }
      },
    );

    helper.createIframes(optionsWrapperDefault, () => { /* empty function */ });
  });

  it('should send mask cvv parameter in the configuration message on frame ready', (done: DoneFn) => {
    createSpiedContainer(PAYSAFE_ATTRIBUTE, 'cvv').and.stub();
    mockIframeCreation();
    const getMaskCvvSpy = spyOn(optionsWrapperDefault, 'getMaskCvv').and.returnValue(true);

    communicationOnSpy.and.callFake(
      (eventType: InternalEvent, id: string, participant: MessageParticipant, frameReadyCallback: MessageCallback) => {
        if (eventType === InternalEvent.FrameReady) {
          expect(id).toEqual(helper.id);
          expect(participant).toEqual(MessageParticipant.Cvv);
          expect(frameReadyCallback).toEqual(jasmine.any(Function));
          frameReadyCallback(null, (message: ConfigurationMessage) => {
            expect(message.maskCvv).toBe(true);
            expect(getMaskCvvSpy).toHaveBeenCalledTimes(1);
            done();
          });
        }
      },
    );

    helper.createIframes(optionsWrapperDefault, () => { /* empty function */ });
  });

  it('should unlock tokenize function on UnlockTokenizeFunction event', (done: DoneFn) => {
    createSpiedContainer(PAYSAFE_ATTRIBUTE, 'card-number').and.stub();
    mockIframeCreation();
    helper.isTokenizeLocked = true;
    communicationSubscribeSpy.and.callFake(
      (eventType: InternalEvent, id: string, participant: MessageParticipant, callback: any) => {
        if (eventType === InternalEvent.UnlockTokenizeFunction) {
          expect(id).toEqual(helper.id);
          callback();
          expect(helper.isTokenizeLocked).toEqual(false);
          done();
        }
      },
    );

    helper.createIframes(optionsWrapperDefault, () => { /* empty function */ });
  });

  it('should log trace messages on iframe creation', () => {
    const traceMock: jasmine.Spy = spyOn(Logger, 'trace');
    createSpiedContainer(PAYSAFE_ATTRIBUTE, 'card-number').and.stub();
    createSpiedContainer(PAYSAFE_ATTRIBUTE, 'cvv').and.stub();
    createSpiedContainer(PAYSAFE_ATTRIBUTE, 'expiry-date').and.stub();
    mockIframeCreation();

    helper.createIframes(optionsWrapperDefault, () => { /* empty function */ });

    expect(traceMock).toHaveBeenCalledTimes(6);
  });

  it('should log trace messages when iframe creation timeouts', (done: DoneFn) => {
    const getStackTraceMock: jasmine.Spy = spyOn(Logger, 'getStacktrace');
    spyOn(optionsWrapperDefault, 'getInitializationTimeout').and.returnValue(1);
    helper.removeIframesFromContainers = (): void => { /* empty function - tries to delete not existing iframes */ };
    createSpiedContainer(PAYSAFE_ATTRIBUTE, 'card-number').and.stub();
    createSpiedContainer(PAYSAFE_ATTRIBUTE, 'cvv').and.stub();
    createSpiedContainer(PAYSAFE_ATTRIBUTE, 'expiry-date').and.stub();
    mockIframeCreation();

    helper.createIframes(optionsWrapperDefault, () => { /* empty function */ });

    setTimeout(() => {
      expect(getStackTraceMock).toHaveBeenCalled();
      done();
    }, 10);
  });

  function mockIframeCreation(): void {
    spyOn(document, 'createElement').and.callFake((elementName: string) => {
      if (elementName !== 'iframe') {
        throw new Error(`document#createElement executed with ${elementName} - only iframe creation is expected`);
      }
      const mock = {
        style: {},
        setAttribute: (name: string, value: string): void => {
          (mock as any)[name] = value;
        },
      };
      return mock as any;
    });
  }
});

describe('Tokenize', () => {
  const INVOCATION_ID = 'invocationId12345';

  let options: any;
  let helper: HostedFieldsHelper;

  beforeEach(() => {
    options = {
      threeDS: {
        amount: 1,
        currency: 'USD',
        accountId: 123,
        authenticationPurpose: 'PAYMENT_TRANSACTION',
        maxAuthorizationsForInstalmentPayment: 321,
        billingCycle: {
          frequency: 3,
          endDate: '2023-09-03',
        },
      },
    };
    helper = new HostedFieldsHelper(INSTANCE_ID);
  });

  afterEach(() => {
    instances.clear();
  });

  it('should return error if there are invalid fields', (done: DoneFn) => {
    helper.hostedFieldsElements.push(new HostedFieldElement(FieldType.ExpiryDate, undefined));
    const expiryDateFieldState = { isValid: false } as any;
    spyOn(helper.instanceState, 'forField').and.returnValue(expiryDateFieldState);

    helper.tokenize(options, INVOCATION_ID, (error: HostedErrorEntity, message: TokenizationResultMessage) => {
      expect(error).toEqual(
        HostedError.createTokenizeInvalidFieldsError([{ field: 'expiry date', message: 'invalid value' }]),
      );
      expect(message).toBeNull();
      done();
    });
  });

  it('should invoke callback with result on reply', (done: DoneFn) => {
    const expectedError = new HostedErrorEntity('1234', 'Sample message');
    const expectedMessage = new TokenizationResultMessage(expectedError, 'xyz123zyx');

    spyOn(TokenizationHelper, 'tokenize').and.callFake(
      (details: Details, callback: (message: TokenizationResultMessage) => void) => {
        expect(callback).toEqual(jasmine.any(Function));
        expect(details).toBeDefined();
        expect(details.options).toEqual(options);
        expect(details.invocationId).toEqual(INVOCATION_ID);
        expect(details.instanceId).toEqual(INSTANCE_ID);
        callback(expectedMessage);
      },
    );

    helper.tokenize(options, INVOCATION_ID, (error: HostedErrorEntity, message: TokenizationResultMessage) => {
      expect(error).toBe(expectedError);
      expect(message).toBe(expectedMessage);
      done();
    });
  });

  it('should send internal event for updating the state of the iframe when 9003 is received from CV', (done: DoneFn) => {
    const fakeError = new HostedErrorEntity('9003', 'Invalid fields: expiry date.');
    const fakeMessage = new TokenizationResultMessage(fakeError, null);
    const expiryDateFieldState = { isValid: true } as any;
    spyOn(helper.instanceState, 'forField').and.returnValue(expiryDateFieldState);

    spyOn(TokenizationHelper, 'tokenize').and.callFake(
      (details: Details, callback: (message: TokenizationResultMessage) => void) => {
        callback(fakeMessage);
      },
    );

    spyOn(ManagedCommunication, 'send').and.callFake(
      (event: InternalEvent, id: string, participant: MessageParticipant, message: TokenizationRequestMessage) => {
        expect(event).toEqual(InternalEvent.UpdateInvalidFieldState);
        expect(id).toEqual('123');
        expect(participant).toEqual(MessageParticipant.ExpiryDate);
        expect(message).toEqual(null);
        expect(expiryDateFieldState.isValid).toEqual(false);
        done();
        return true;
      },
    );

    helper.tokenize(options, INVOCATION_ID, () => { /* empty function */ });
  });
});

describe('Helper fields', () => {
  let helper: HostedFieldsHelper;

  beforeEach(() => {
    helper = new HostedFieldsHelper(INSTANCE_ID);
  });

  afterEach(() => {
    instances.clear();
  });

  const emptyValuesForSelector = ['', '  '];
  emptyValuesForSelector.forEach((selectors) => {
    it('should throw exception when empty string param is passed', () => {
      try {
        helper.parseAndValidateSelectors(selectors);
        fail('Should have thrown error.');
      } catch (e) {
        matchErrorResponse(e, HostedError.createNoFieldsSpecifiedError(INSTANCE_ID));
      }
    });
  });

  const invalidValuesForSelector = [null, undefined, {}, [], 3, (): void => { /* empty function */ }];
  invalidValuesForSelector.forEach((selectors) => {
    it('should throw exception when non string param is passed', () => {
      try {
        helper.parseAndValidateSelectors(selectors as string);
        fail('Should have thrown error.');
      } catch (e) {
        matchErrorResponse(e, HostedError.createSelectorsShouldBeStringError(INSTANCE_ID));
      }
    });
  });

  const invalidFieldTypes = ['InvalidFieldType cvv', 'cvv    InvalidFieldType  ', 'cvv cardNumber InvalidFieldType'];
  invalidFieldTypes.forEach((selectors) => {
    it('should throw exception when invalid field type is passed', () => {
      helper.hostedFieldsElements.push(new HostedFieldElement(FieldType.Cvv, undefined));
      helper.hostedFieldsElements.push(new HostedFieldElement(FieldType.CardNumber, undefined));

      try {
        helper.parseAndValidateSelectors(selectors);
        fail('Should have thrown error.');
      } catch (e) {
        matchErrorResponse(e, HostedError.createFieldNotSupportedError('InvalidFieldType', INSTANCE_ID));
      }
    });
  });

  it('should throw exception when the field has not been created', () => {
    helper.hostedFieldsElements.push(new HostedFieldElement(FieldType.Cvv, undefined));
    helper.hostedFieldsElements.push(new HostedFieldElement(FieldType.CardNumber, undefined));
    helper.hostedFieldsElements.push(new HostedFieldElement(FieldType.ExpiryDate, undefined));

    try {
      helper.parseAndValidateSelectors('expiryMonth');
      fail('Should have thrown error.');
    } catch (e) {
      matchErrorResponse(e, HostedError.createFieldNotSupportedForInstanceError('expiryMonth', INSTANCE_ID));
    }
  });

  it('should return multiple fields when multiple selectors are passed', () => {
    helper.hostedFieldsElements.push(new HostedFieldElement(FieldType.Cvv, undefined));
    helper.hostedFieldsElements.push(new HostedFieldElement(FieldType.CardNumber, undefined));
    helper.hostedFieldsElements.push(new HostedFieldElement(FieldType.ExpiryDate, undefined));

    const fieldsCollection = helper.parseAndValidateSelectors('expiryDate cvv CardNumber');
    expect(fieldsCollection).toEqual([FieldType.ExpiryDate, FieldType.Cvv, FieldType.CardNumber]);
  });

  it('should return single field when only one selector is passed', () => {
    helper.hostedFieldsElements.push(new HostedFieldElement(FieldType.ExpiryDate, undefined));

    const field = helper.parseAndValidateSelectors('expiryDate');
    expect(field).toEqual([FieldType.ExpiryDate]);
  });

  it('should not return duplicated fields when selector with duplication is passed', () => {
    helper.hostedFieldsElements.push(new HostedFieldElement(FieldType.Cvv, undefined));
    helper.hostedFieldsElements.push(new HostedFieldElement(FieldType.ExpiryDate, undefined));

    const field = helper.parseAndValidateSelectors('expiryDate cvv expiryDate');
    expect(field).toEqual([FieldType.ExpiryDate, FieldType.Cvv]);
  });

  it('should remove iframes from containers', () => {
    const cardNumberIframe = document.createElement('iframe');
    const cvvIframe = document.createElement('iframe');
    const expiryDateIframe = document.createElement('iframe');
    createContainers('id', ['cardNumber', 'cvv', 'expiryDate']);

    const cardNumberContainer = document.getElementById('cardNumber');
    cardNumberContainer.appendChild(cardNumberIframe);
    const cvvContainer = document.getElementById('cvv');
    cvvContainer.appendChild(cvvIframe);
    const expiryDateContainer = document.getElementById('expiryDate');
    expiryDateContainer.appendChild(expiryDateIframe);

    helper.hostedFieldsElements.push(new HostedFieldElement(FieldType.Cvv, cardNumberIframe));
    helper.hostedFieldsElements.push(new HostedFieldElement(FieldType.CardNumber, cvvIframe));
    helper.hostedFieldsElements.push(new HostedFieldElement(FieldType.ExpiryDate, expiryDateIframe));

    helper.removeIframesFromContainers();

    expect(cardNumberContainer.getElementsByTagName('iframe')[0]).toBeUndefined();
    expect(cvvContainer.getElementsByTagName('iframe')[0]).toBeUndefined();
    expect(expiryDateContainer.getElementsByTagName('iframe')[0]).toBeUndefined();
  });
});

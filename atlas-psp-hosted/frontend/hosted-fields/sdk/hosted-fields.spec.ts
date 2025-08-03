import * as Logger from 'sdk/logger';
import * as Utilities from 'hosted-utils';
import * as Validator from 'sdk/options/tokenize-options-validation';
import { EventSubscriberConfigurator } from 'sdk/event/event-listener-configuration';
import { FieldImpl } from 'sdk/field';
import { FieldsCollection } from 'sdk/fields';
import { FieldType } from 'common/field-type';
import { HostedFieldElement } from 'sdk/hosted-field-element';
import { HostedFieldsHelper } from 'sdk/helper';
import { HostedFieldsOptionsWrapper } from 'sdk/options/setup-options-wrapper';
import { instances } from 'sdk/instances';
import { InteractionEvent } from 'common/event-type';
import { matchErrorResponse } from 'sdk/spec-util.spec';
import { ThreeDSv2Helper } from 'sdk/tokenization/three-d-secure-v2';
import { TokenizationResultMessage } from 'common/messages/tokenization-result';
import { TokenizeOptions } from 'sdk/options/tokenize-options';
import { createHostedFieldsInstance, HostedFields } from 'sdk/hosted-fields';
import { Details, ThreeDSHelper } from 'sdk/tokenization/three-d-secure';

describe('[UNIT TEST] Hosted fields.', () => {
  const optionsWrapper = new HostedFieldsOptionsWrapper({});
  const HOSTED_FIELDS_INSTANCE_ID = 'instanceId12345';
  const apiKey = 'vNIXE0xscrmjlyV';
  const TOKENIZE_OPTIONS: TokenizeOptions = {
    threeDS: {
      amount: 5,
      currency: 'USD',
      accountId: 123,
    },
    vault: {
      holderName: 'John Smith',
      billingAddress: {
        country: 'CA',
        zip: 'M5H',
        state: 'ON',
        city: 'Smiths Falls',
        street: 'Aberdeen Ave',
        street2: 'No. 96',
      },
    },
  };
  const THREE_DS_TOKENIZE_OPTIONS: TokenizeOptions = {
    threeDS: {
      amount: 5,
      currency: 'USD',
      accountId: 123,
      useThreeDSecureVersion2: true,
    },
    vault: {
      holderName: 'John Smith',
      billingAddress: {
        country: 'CA',
        zip: 'M5H',
        state: 'ON',
        city: 'Smiths Falls',
        street: 'Aberdeen Ave',
        street2: 'No. 96',
      },
    },
  };
  const FAILED_LOADING_3DS_SDK_MESSAGE = 'Failed to load 3ds sdk.';
  let passedTokenizeOptions: TokenizeOptions;
  let createIframesSpy: jasmine.Spy;
  let parseAndValidateSelectorsSpy: jasmine.Spy;
  let eventSubscriberConfiguratorApplySpy: jasmine.Spy;
  let hostedFieldsHelperTokenizeSpy: jasmine.Spy;
  let utilitiesGenerateGuidSpy: jasmine.Spy;
  let handleThreeDSv2Spy: jasmine.Spy;
  let utilitiesLoadJsFileSpy: jasmine.Spy;
  let loggerLogSpy: jasmine.Spy;
  let isDeviceIosSpy: jasmine.Spy;
  let registerForTouchStartEventSpy: jasmine.Spy;

  beforeEach(() => {
    createIframesSpy = spyOn(HostedFieldsHelper.prototype, 'createIframes').and.stub();
    parseAndValidateSelectorsSpy = spyOn(HostedFieldsHelper.prototype, 'parseAndValidateSelectors').and.stub();
    eventSubscriberConfiguratorApplySpy = spyOn(EventSubscriberConfigurator, 'apply').and.stub();
    hostedFieldsHelperTokenizeSpy = spyOn(HostedFieldsHelper.prototype, 'tokenize').and.stub();
    utilitiesGenerateGuidSpy = spyOn(Utilities, 'generateGUID').and.stub();
    handleThreeDSv2Spy = spyOn(ThreeDSv2Helper, 'handleThreeDSv2').and.stub();
    passedTokenizeOptions = JSON.parse(JSON.stringify(TOKENIZE_OPTIONS));
    utilitiesLoadJsFileSpy = spyOn(Utilities, 'loadJsFile').and.returnValue(Promise.resolve() as any);
    loggerLogSpy = spyOn(Logger, 'log').and.stub();
    spyOn(Utilities.LogMessage, 'createThreeDSecureSdkLoadingFailed').and.returnValue(
      new Utilities.LogMessageEntity(Utilities.LogType.CONVERSION, FAILED_LOADING_3DS_SDK_MESSAGE),
    );
    isDeviceIosSpy = spyOn(Utilities.iosHelper, 'isDeviceIos').and.returnValue(false);
    registerForTouchStartEventSpy = spyOn(Utilities.iosHelper, 'registerForTouchStartEvent').and.stub();
  });

  afterEach(() => {
    instances.clear();
  });

  it('should create iframes', () => {
    createHostedFieldsInstance(apiKey, HOSTED_FIELDS_INSTANCE_ID, optionsWrapper, () => {
      /* empty function */
    });

    expect(createIframesSpy).toHaveBeenCalled();
  });

  it('should create instance variables for each field with expiry date', () => {
    createIframesSpy.and.callFake(() => {
      const { hostedFieldsElements } = instances.findById(HOSTED_FIELDS_INSTANCE_ID);
      hostedFieldsElements.push(new HostedFieldElement(FieldType.Cvv, undefined));
      hostedFieldsElements.push(new HostedFieldElement(FieldType.CardNumber, undefined));
      hostedFieldsElements.push(new HostedFieldElement(FieldType.ExpiryDate, undefined));
    });
    const hostedFields = createHostedFieldsInstance(apiKey, HOSTED_FIELDS_INSTANCE_ID, optionsWrapper, () => {
      /* empty function */
    });

    const fields = hostedFields.fields as any;

    expect(fields.cvv).toEqual(jasmine.any(FieldImpl));
    expect(fields.cardNumber).toEqual(jasmine.any(FieldImpl));
    expect(fields.expiryDate).toEqual(jasmine.any(FieldImpl));
  });

  it('should create instance variables for each field with expiry month and year', () => {
    createIframesSpy.and.callFake(() => {
      const { hostedFieldsElements } = instances.findById(HOSTED_FIELDS_INSTANCE_ID);
      hostedFieldsElements.push(new HostedFieldElement(FieldType.Cvv, undefined));
      hostedFieldsElements.push(new HostedFieldElement(FieldType.CardNumber, undefined));
      hostedFieldsElements.push(new HostedFieldElement(FieldType.ExpiryMonth, undefined));
      hostedFieldsElements.push(new HostedFieldElement(FieldType.ExpiryYear, undefined));
    });
    const hostedFields = createHostedFieldsInstance(apiKey, HOSTED_FIELDS_INSTANCE_ID, optionsWrapper, () => {
      /* empty function */
    });

    const fields = hostedFields.fields as any;

    expect(fields.cvv).toEqual(jasmine.any(FieldImpl));
    expect(fields.cardNumber).toEqual(jasmine.any(FieldImpl));
    expect(fields.expiryMonth).toEqual(jasmine.any(FieldImpl));
    expect(fields.expiryYear).toEqual(jasmine.any(FieldImpl));
  });

  it('should return single field handler when one field is queried', () => {
    parseAndValidateSelectorsSpy.and.returnValue([FieldType.Cvv]);
    const hostedFields = createHostedFieldsInstance(apiKey, HOSTED_FIELDS_INSTANCE_ID, optionsWrapper, () => {
      /* empty function */
    });
    const selector = 'cvv';

    const fields = hostedFields.fields(selector);

    expect(fields).toEqual(jasmine.any(FieldImpl));
    expect(parseAndValidateSelectorsSpy).toHaveBeenCalledWith(selector);
  });

  it('should return field collection handler when multiple fields are queried', () => {
    parseAndValidateSelectorsSpy.and.returnValue([FieldType.Cvv, FieldType.CardNumber, FieldType.ExpiryDate]);
    const hostedFields = createHostedFieldsInstance(apiKey, HOSTED_FIELDS_INSTANCE_ID, optionsWrapper, () => {
      /* empty function */
    });
    const selector = 'cvv cardNumber, expiryDate';

    const fields = hostedFields.fields(selector);

    expect(fields).toEqual(jasmine.any(FieldsCollection));
    expect(parseAndValidateSelectorsSpy).toHaveBeenCalledWith(selector);
  });

  it('should call event subscriber configuration apply', () => {
    const instance = createHostedFieldsInstance(apiKey, HOSTED_FIELDS_INSTANCE_ID, optionsWrapper, () => {
      /* empty function */
    });

    expect(eventSubscriberConfiguratorApplySpy).toHaveBeenCalledWith(
      instance,
      Array<FieldType>(),
      [InteractionEvent.CardBrandRecognition, InteractionEvent.Submit],
      instance,
      jasmine.any(HostedFieldsHelper),
    );
  });

  it('should generate new invocationId on tokenize call', (done: DoneFn) => {
    hostedFieldsHelperTokenizeSpy.and.callFake(
      (
        options: TokenizeOptions,
        invocationId: string,
        callback: (errorResponse: Utilities.HostedErrorEntity, message: TokenizationResultMessage) => void,
      ) => {
        callback(undefined, {
          errorResponse: Utilities.HostedError.createCustomerVaultError('1000', 'Internal Error'),
          token: undefined,
          threeDS: undefined,
        });
      },
    );
    const hostedFields = createHostedFieldsInstance(apiKey, HOSTED_FIELDS_INSTANCE_ID, optionsWrapper, () => {
      /* empty function */
    });

    hostedFields.tokenize(undefined, () => {
      hostedFields.tokenize(undefined, () => {
        expect(utilitiesGenerateGuidSpy).toHaveBeenCalledTimes(2);
        expect(loggerLogSpy).not.toHaveBeenCalledWith(
          Utilities.LogMessage.createMultipleTokenizeFunctionInvokationMessage(),
          HOSTED_FIELDS_INSTANCE_ID,
        );
        done();
      });
    });
  });

  it('should call validator with correct params and invoke callback with correct validation error', (done: DoneFn) => {
    const validationError = new Utilities.HostedErrorEntity('9044');
    const hostedFields = createHostedFieldsInstance(apiKey, HOSTED_FIELDS_INSTANCE_ID, optionsWrapper, () => {
      /* empty function */
    });

    spyOn(Validator, 'validateTokenizeOptions').and.callFake((optionsToValidate: TokenizeOptions) => {
      expect(optionsToValidate).toEqual(TOKENIZE_OPTIONS);
      throw validationError;
    });

    hostedFields.tokenize(passedTokenizeOptions, (instance: HostedFields, error: Utilities.HostedErrorEntity) => {
      matchErrorResponse(error, validationError);
      done();
    });
  });

  it('should invoke callback with unhandled error if validation has thrown non CommonError', (done: DoneFn) => {
    const hostedFields = createHostedFieldsInstance(apiKey, HOSTED_FIELDS_INSTANCE_ID, optionsWrapper, () => {
      /* empty function */
    });

    spyOn(Validator, 'validateTokenizeOptions').and.callFake(() => {
      throw new Error();
    });

    hostedFields.tokenize(undefined, (instance: HostedFields, error: Utilities.HostedErrorEntity) => {
      const expectedError = Utilities.HostedError.createUnhandledErrorError();
      expectedError.correlationId = HOSTED_FIELDS_INSTANCE_ID;
      matchErrorResponse(error, expectedError);
      done();
    });
  });

  it('should call ThreeDSHelper with correct params', (done: DoneFn) => {
    const threeDSMessage = {
      id: 'three-ds-id',
      acsURL: 'acs-url.com',
      paReq: 'paReq',
    };
    const expectedInvocationId = 'invocation-id';

    utilitiesGenerateGuidSpy.and.returnValues(expectedInvocationId);

    spyOn(Validator, 'validateTokenizeOptions').and.stub();

    hostedFieldsHelperTokenizeSpy.and.callFake(
      (
        options: TokenizeOptions,
        invocationId: string,
        callback: (errorResponse: Utilities.HostedErrorEntity, message: TokenizationResultMessage) => void,
      ) => {
        callback(undefined, {
          errorResponse: undefined,
          token: undefined,
          threeDS: threeDSMessage,
        });
      },
    );

    spyOn(ThreeDSHelper, 'redirectToBankUrl').and.callFake((details: Details) => {
      expect(details.instanceId).toEqual(HOSTED_FIELDS_INSTANCE_ID);
      expect(details.invocationId).toEqual(expectedInvocationId);
      expect(details.acsUrl).toEqual(threeDSMessage.acsURL);
      expect(details.enrollmentId).toEqual(threeDSMessage.id);
      expect(details.paReq).toEqual(threeDSMessage.paReq);
      expect(details.accountId).toEqual(TOKENIZE_OPTIONS.threeDS.accountId);
      expect(details.vault).toEqual(TOKENIZE_OPTIONS.vault);
      done();
    });

    const hostedFields = createHostedFieldsInstance(apiKey, HOSTED_FIELDS_INSTANCE_ID, optionsWrapper, () => {
      /* empty function */
    });

    hostedFields.tokenize(passedTokenizeOptions, () => {
      /* empty function */
    });
  });

  it('should call ThreeDSv2Helper with correct params if device fingerprinting is required', (done: DoneFn) => {
    const threeDSMessage = { cardBin: '400000' };
    const expectedInvocationId = 'invocation-id';
    const token = 'SC6FXI7hqSgJaKbf';

    utilitiesGenerateGuidSpy.and.returnValues(expectedInvocationId);

    spyOn(Validator, 'validateTokenizeOptions').and.stub();

    hostedFieldsHelperTokenizeSpy.and.callFake(
      (
        tokenizeOptions: TokenizeOptions,
        invocationId: string,
        callback: (errorResponse: Utilities.HostedErrorEntity, message: TokenizationResultMessage) => void,
      ) => {
        callback(undefined, {
          errorResponse: undefined,
          token: undefined,
          threeDS: threeDSMessage,
        });
      },
    );

    handleThreeDSv2Spy.and.callFake((hostedFieldsInstanceId: string, invocationId: string, cardBin: string) => {
      expect(hostedFieldsInstanceId).toEqual(HOSTED_FIELDS_INSTANCE_ID);
      expect(invocationId).toEqual(expectedInvocationId);
      expect(options).toEqual(THREE_DS_TOKENIZE_OPTIONS);
      expect(cardBin).toEqual('400000');
      return Promise.resolve(token);
    });

    const hostedFields = createHostedFieldsInstance(apiKey, HOSTED_FIELDS_INSTANCE_ID, optionsWrapper, () => {
      /* empty function */
    });

    let options = JSON.parse(JSON.stringify(THREE_DS_TOKENIZE_OPTIONS));
    hostedFields.tokenize(options, (instance: any, error: any, result: any) => {
      expect(instance).toBeDefined();
      expect(error).toBeNull();
      expect(result.token).toEqual(token);
      done();
    });
  });

  it('should load the 3DS v2 SDK from the correct address', (done: DoneFn) => {
    utilitiesLoadJsFileSpy.and.returnValue(Promise.reject(new Error('failed')));
    loggerLogSpy.and.callFake((message: Utilities.LogMessageEntity, instanceId: string, environmentUrl: string) => {
      expect(message.type).toBe(Utilities.LogType.CONVERSION);
      expect(message.message).toBe(FAILED_LOADING_3DS_SDK_MESSAGE);
      expect(instanceId).toBeUndefined();
      expect(environmentUrl).toBe('https://hosted.paysafe.com/');
      done();
    });

    createHostedFieldsInstance(apiKey, HOSTED_FIELDS_INSTANCE_ID, optionsWrapper, () => {
      /* empty function */
    });

    expect(utilitiesLoadJsFileSpy).toHaveBeenCalledWith(
      'https://hosted.paysafe.com/threedsecure/js/latest/paysafe.threedsecure.min.js',
      jasmine.any(Function),
    );
  });

  it('should register for touchstart if device is using ios and instance is successfully created', (done: DoneFn) => {
    isDeviceIosSpy.and.returnValue(true);
    createIframesSpy.and.callFake((options: any, callback: (error?: Utilities.HostedErrorEntity) => void) => {
      expect(options).toEqual(optionsWrapper);
      callback();
    });

    createHostedFieldsInstance(apiKey, HOSTED_FIELDS_INSTANCE_ID, optionsWrapper, (instance: any, error: any) => {
      expect(instance).not.toBeNull();
      expect(error).toBeNull();
      expect(registerForTouchStartEventSpy).toHaveBeenCalled();
      done();
    });
  });

  it('should invoke tokenize function once and send log message for second attempt', () => {
    const hostedFields = createHostedFieldsInstance(apiKey, HOSTED_FIELDS_INSTANCE_ID, optionsWrapper, () => {
      /* empty function */
    });

    hostedFields.tokenize(undefined, () => {
      /* empty function */
    });
    hostedFields.tokenize(undefined, () => {
      /* empty function */
    });

    expect(hostedFieldsHelperTokenizeSpy).toHaveBeenCalledTimes(1);
    expect(loggerLogSpy).toHaveBeenCalledTimes(1);
    expect(loggerLogSpy).toHaveBeenCalledWith(
      Utilities.LogMessage.createMultipleTokenizeFunctionInvokationMessage(),
      HOSTED_FIELDS_INSTANCE_ID,
    );
  });
});

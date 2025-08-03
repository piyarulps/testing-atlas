import * as HostedFields from 'sdk/hosted-fields';
import * as Logger from 'sdk/logger';
import * as Util from 'hosted-utils';
import { HostedFieldsOptionsWrapper } from 'sdk/options/setup-options-wrapper';
import { instances } from 'sdk/instances';
import { matchErrorResponse } from 'sdk/spec-util.spec';
import { setup } from 'sdk/index';
import { VERSION } from 'common/meta-info';

describe('[UNIT TEST] Hosted fields setup function.', () => {
  const API_KEY
    = 'aWRfMTAwMzU3NjY1MF9jdXN0b21lclByb2ZpbGU6Qi1xYTItMC01ODE4YzdkYy0wLTMwMmMwMjE0MmE1NWI5MzlhNz'
    + 'Q4MWQ3NDZlZjI1Y2ZmOWRlZDRjY2FhMTJkYzljZTAyMTQxM2M5ZjEwN2FkNDM0NWU3Y2E4NjUyOGQ3M2RkNGUwOWVlM2M4YjRh';
  const ENVIRONMENT_URL = 'https://hosted.paysafe.com/';
  const HOSTED_FIELDS_INSTANCE_ID = 'instanceId12345';
  const UNHANDLED_ERROR_MESSAGE = new Util.LogMessageEntity(
    Util.LogType.ERROR,
    'Unhandled error occurred.Error: undefined is not constructor',
  );
  const INVOCATION_OF_SETUP_MESSAGE = new Util.LogMessageEntity(
    Util.LogType.CONVERSION,
    `Invocation of hosted fields setup with id: ${HOSTED_FIELDS_INSTANCE_ID} and version: ${VERSION}`,
  );

  let loggerSpy: jasmine.Spy;
  let optionsValidationSpy: jasmine.Spy;
  let isFunctionSpy: jasmine.Spy;
  let isApiKey: jasmine.Spy;
  let catchUnexpectedErrorSpy: jasmine.Spy;
  let instancesFindByIdSpy: jasmine.Spy;

  beforeEach(() => {
    spyOn(Util.BasicValidation, 'isString').and.callThrough();
    isFunctionSpy = spyOn(Util.BasicValidation, 'isFunction').and.callThrough();
    optionsValidationSpy = spyOn(HostedFieldsOptionsWrapper.prototype, 'validate').and.stub();
    loggerSpy = spyOn(Logger, 'log').and.stub();
    spyOn(Util, 'generateGUID').and.returnValue(HOSTED_FIELDS_INSTANCE_ID);
    isApiKey = spyOn(Util.BasicValidation, 'isApiKey').and.callThrough();
    catchUnexpectedErrorSpy = spyOn(Util, 'catchUnexpectedError').and.stub();
    instancesFindByIdSpy = spyOn(instances, 'findById').and.stub();
  });

  it('should call createHostedFieldsInstance for valid parameters', () => {
    const createHostedFieldsInstanceSpy = spyOn(HostedFields, 'createHostedFieldsInstance').and.stub();

    setup(API_KEY, {}, () => { /* empty function */ });

    expect(optionsValidationSpy).toHaveBeenCalled();
    expect(createHostedFieldsInstanceSpy).toHaveBeenCalled();
  });

  it('should notify callback with error if error occurs', (done: DoneFn) => {
    spyOn(HostedFields, 'createHostedFieldsInstance').and.throwError('undefined is not constructor');

    setup(API_KEY, {}, (instance: any, error: any) => {
      const expectedError = Util.HostedError.createUnhandledErrorError();
      expectedError.correlationId = HOSTED_FIELDS_INSTANCE_ID;
      matchErrorResponse(error, expectedError);
      expect(instance).toBeNull();
      expect(loggerSpy).toHaveBeenCalled();
      const loggerSpyArgs = loggerSpy.calls.argsFor(1);
      expect(loggerSpyArgs[0]).toEqual(UNHANDLED_ERROR_MESSAGE);
      expect(loggerSpyArgs[1]).toEqual(HOSTED_FIELDS_INSTANCE_ID);
      expect(loggerSpyArgs[2]).toEqual(ENVIRONMENT_URL);
      done();
    });
  });

  it('should log instance setup converson message', () => {
    spyOn(HostedFields, 'createHostedFieldsInstance').and.stub();

    setup(API_KEY, {}, () => { /* empty function */ });

    expect(loggerSpy).toHaveBeenCalledWith(INVOCATION_OF_SETUP_MESSAGE, HOSTED_FIELDS_INSTANCE_ID, ENVIRONMENT_URL);
  });

  it('should fail for invalid apiKey - 1234', () => {
    try {
      setup(1234 as any, {}, () => { /* empty function */ });
    } catch (error) {
      matchErrorResponse(error, Util.HostedError.createInvalidApiKeyError());
    }
    expect(isApiKey).toHaveBeenCalledWith(1234);
  });

  it('should fail for invalid callback - 1234', () => {
    try {
      setup(API_KEY, {}, 1234 as any);
    } catch (error) {
      matchErrorResponse(error, Util.HostedError.createInvalidCallbackError(HOSTED_FIELDS_INSTANCE_ID));
    }
    expect(isFunctionSpy).toHaveBeenCalledWith(1234);
  });

  it('should invoke catchUnexpectedError on error.', () => {
    const error = {
      message: 'error',
      errorType: 'errorType',
    };
    catchUnexpectedErrorSpy.and.callFake((str: any, callback: Function) => {
      callback(error);
    });
    setup(API_KEY, {}, () => { /* empty function */ });
    const logMessageEntity = new Util.LogMessageEntity(Util.LogType.CONVERSION, {
      ...error,
      correlationId: HOSTED_FIELDS_INSTANCE_ID,
    });
    expect(loggerSpy).toHaveBeenCalledWith(logMessageEntity, undefined, ENVIRONMENT_URL);
  });

  it('should unlock tokenize function if unexpected error occurs', () => {
    const helperMock = {
      isTokenizeLocked: true,
    };
    instancesFindByIdSpy.and.returnValue(helperMock);
    catchUnexpectedErrorSpy.and.callFake((str: any, callback: Function) => {
      callback({
        message: 'error',
        errorType: 'errorType',
      });
    });
    setup(API_KEY, {}, () => { /* empty function */ });
    expect(helperMock.isTokenizeLocked).toEqual(false);
  });
});

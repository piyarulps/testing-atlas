import { ErrorHandlerService } from 'internal/src/app/cards/error-handler.service';
import { InternalLoggerService } from 'internal/src/app/shared/services/internal-logger.service';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { TestBed } from '@angular/core/testing';
import { CommunicationError, ErrorType } from 'internal/src/app/shared/helpers/error-mapping.helper';
import {
  CustomerVaultError, HostedError, HostedErrorEntity, LogMessageEntity, LogType,
} from 'hosted-utils';

const CONNECTION_ERROR = 'Connection error';
const THREE_DS_FAIL_ERROR = 'ThreeDS has failed. Reference Number: ';
const SESSION_EXPIRED_ERROR = 'Your payment session has expired. Please try again.';
const STATUS = 200;
const DATA = 'Test data';
const INSTANCE_ID = '243dd84d-f2c9-4419-9179-997143352823';

const SETUP_CONFIG_PROVIDER: any = {
  instanceId: INSTANCE_ID,
  translation: {
    connectionError: CONNECTION_ERROR,
    threedsFailError: THREE_DS_FAIL_ERROR,
    sessionExpiredError: SESSION_EXPIRED_ERROR,
  },
};

describe('[UNIT TEST] ErrorHandlerService - CARDS.', () => {
  let service: ErrorHandlerService;

  let internalLoggerServiceLogSpy: jasmine.Spy;

  beforeEach(() => {
    const loggerService: jasmine.SpyObj<InternalLoggerService> = jasmine.createSpyObj('InternalLoggerService', ['log']);
    TestBed.configureTestingModule({
      providers: [
        ErrorHandlerService,
        { provide: SetupConfigProvider, useValue: SETUP_CONFIG_PROVIDER },
        { provide: InternalLoggerService, useValue: loggerService },
      ],
    }).compileComponents();
    service = TestBed.get(ErrorHandlerService);
    internalLoggerServiceLogSpy = loggerService.log;
  });

  it('should return connection error with display type when no error response is present', () => {
    const result: CommunicationError = handleBackendError(undefined);

    expect(result.error).toBeUndefined();
    expect(result.invalidFields).toBeUndefined();
    expect(result.message).toBe(CONNECTION_ERROR);
    expect(result.type).toBe(ErrorType.Display);
  });

  for (const code of ['9039', '9040']) {
    it('should return three ds failure on appropriate error response', () => {
      const result: CommunicationError = handleBackendError(newVaultError(code, undefined));

      expect(result.error).toBeUndefined();
      expect(result.invalidFields).toBeUndefined();
      expect(result.message).toBe(THREE_DS_FAIL_ERROR + INSTANCE_ID);
      expect(result.type).toBe(ErrorType.Display);
    });
  }

  it('should return callback error on billing address field error response', () => {
    const expectedError: HostedErrorEntity = HostedError.createInvalidBillingAddressZipError();
    const result: CommunicationError = handleBackendError(newVaultError('XXX', undefined, 'billingAddress.zip'));

    expect(result.error).toBeDefined();
    expect(result.error.code).toBe(expectedError.code);
    expect(result.error.displayMessage).toBe(expectedError.displayMessage);
    expect(result.error.detailedMessage).toBe(expectedError.detailedMessage);
    expect(result.invalidFields).toBeUndefined();
    expect(result.message).toBeUndefined();
    expect(result.type).toBe(ErrorType.Callback);
  });

  it('should return fields error on form field error response', () => {
    const result: CommunicationError = handleBackendError(newVaultError('XXX', undefined, 'card.holderName'));

    expect(result.error).toBeUndefined();
    expect(result.invalidFields).toEqual(['name']);
    expect(result.message).toBeUndefined();
    expect(result.type).toBe(ErrorType.Fields);
  });

  it('should return callback error on unmapped field error response', () => {
    const expectedError: HostedErrorEntity = HostedError.createCustomerVaultError('7000', 'Invalid expiry month');
    const result: CommunicationError = handleBackendError(
      newVaultError('7000', 'Invalid expiry month', 'cardExpiryMonth'),
    );

    expect(result.error).toBeDefined();
    expect(result.error.code).toBe(expectedError.code);
    expect(result.error.displayMessage).toBe(expectedError.displayMessage);
    expect(result.error.detailedMessage).toBe(expectedError.detailedMessage);
    expect(result.invalidFields).toBeUndefined();
    expect(result.message).toBeUndefined();
    expect(result.type).toBe(ErrorType.Callback);
  });

  it('should return callback error on unhandled error response', () => {
    const expectedError: HostedErrorEntity = HostedError.createCustomerVaultError('7000', 'Authorization failed');
    const result: CommunicationError = handleBackendError(newVaultError('7000', 'Authorization failed'));

    expect(result.error).toBeDefined();
    expect(result.error.code).toBe(expectedError.code);
    expect(result.error.displayMessage).toBe(expectedError.displayMessage);
    expect(result.error.detailedMessage).toBe(expectedError.detailedMessage);
    expect(result.invalidFields).toBeUndefined();
    expect(result.message).toBeUndefined();
    expect(result.type).toBe(ErrorType.Callback);
  });

  it('should log failed to parse response error message', () => {
    const result: CommunicationError = handleBackendError(undefined);

    expect(result.error).toBeUndefined();
    expect(result.invalidFields).toBeUndefined();
    expect(result.message).toBe(CONNECTION_ERROR);
    expect(result.type).toBe(ErrorType.Display);
    expect(internalLoggerServiceLogSpy).toHaveBeenCalledWith(
      new LogMessageEntity(LogType.ERROR, `Error parsing response: ${DATA}`),
    );
  });

  it('should return expired session on appropriate error response', () => {
    const result: CommunicationError = handleBackendError(newVaultError('9107', undefined));

    expect(result.error).toBeUndefined();
    expect(result.invalidFields).toBeUndefined();
    expect(result.message).toBe(SESSION_EXPIRED_ERROR);
    expect(result.type).toBe(ErrorType.Display);
  });

  it('should handle properly threeDS invalid fields', () => {
    const error: CustomerVaultError = {
      code: '5068',
      message: 'Invalid fields',
      fieldErrors: [
        { field: 'threeDSecure.userAccountDetails', error: 'should be object' },
        { field: 'threeDSecure.purchasedGiftCardDetails', error: 'should be object' },
        { field: 'card.holderName', error: 'should be object' },
      ],
    } as any;

    const result: CommunicationError = handleBackendError(error);

    expect(result.error).toEqual(
      HostedError.createTokenizeInvalidFieldsError([
        { field: 'threeDS.userAccountDetails', message: 'should be object' },
        { field: 'threeDS.purchasedGiftCardDetails', message: 'should be object' },
      ]),
    );
    expect(result.invalidFields).toBeUndefined();
    expect(result.message).toBeUndefined();
    expect(result.type).toBe(ErrorType.Callback);
  });

  function newVaultError(code: string, message: string, fieldError?: string): CustomerVaultError {
    let fieldErrors: [{ error: string; field: string }];
    if (fieldError) {
      fieldErrors = [{ error: `Invalid ${fieldError}`, field: fieldError }];
    }
    return {
      code,
      fieldErrors,
      message,
      links: undefined,
    } as any;
  }

  function handleBackendError(errorResponse: CustomerVaultError): CommunicationError {
    return service.handleBackendError(errorResponse, DATA, STATUS);
  }
});

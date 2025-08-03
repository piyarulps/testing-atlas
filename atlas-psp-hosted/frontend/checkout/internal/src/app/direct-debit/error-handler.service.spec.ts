import { ErrorHandlerService } from 'internal/src/app/direct-debit/error-handler.service';
import { InternalLoggerService } from 'internal/src/app/shared/services/internal-logger.service';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { TestBed } from '@angular/core/testing';
import { CommunicationError, ErrorType } from 'internal/src/app/shared/helpers/error-mapping.helper';
import {
  CustomerVaultError, HostedError, HostedErrorEntity, LogMessageEntity, LogType,
} from 'hosted-utils';

const CONNECTION_ERROR = 'Connection error';
const DIRECT_DEBIT_BANK_ACCOUNT_FAILED = 'Direct Debit has failed';
const STATUS = 200;
const DATA = 'Test data';

const SETUP_CONFIG_PROVIDER: any = {
  translation: {
    connectionError: CONNECTION_ERROR,
    directDebitBankAccountFailed: DIRECT_DEBIT_BANK_ACCOUNT_FAILED,
  },
};

describe('[UNIT TEST] ErrorHandlerService - DD.', () => {
  let service: ErrorHandlerService;

  let internalLoggerServiceLogSpy: jasmine.Spy;

  beforeEach(() => {
    const loggerService: jasmine.SpyObj<any> = jasmine.createSpyObj('InternalLoggerService', ['log']);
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

  it('should return fields error on form field error response', () => {
    const result: CommunicationError = handleBackendError(newVaultError('XXX', undefined, 'billingAddress.street'));

    expect(result.error).toBeUndefined();
    expect(result.invalidFields).toEqual(['street']);
    expect(result.message).toBeUndefined();
    expect(result.type).toBe(ErrorType.Fields);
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

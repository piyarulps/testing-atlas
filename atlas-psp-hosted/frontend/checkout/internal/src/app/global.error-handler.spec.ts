import { GlobalErrorHandler } from 'internal/src/app/global.error-handler';
import { InternalLoggerService } from 'internal/src/app/shared/services/internal-logger.service';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { TestBed } from '@angular/core/testing';
import { LogMessageEntity, LogType } from 'hosted-utils';

describe('[UNIT TEST] GlobalErrorHandler.', () => {
  let globalErrorHandler: GlobalErrorHandler;
  let setupConfigProviderSpy: SetupConfigProvider;
  let loggerSpy: jasmine.Spy;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        GlobalErrorHandler,
        InternalLoggerService,
        {
          provide: SetupConfigProvider,
          useValue: jasmine.createSpyObj('SetupConfigProvider', ['subscribeForConfigurationReceived']),
        },
      ],
    });

    globalErrorHandler = TestBed.get(GlobalErrorHandler);
    setupConfigProviderSpy = TestBed.get(SetupConfigProvider);
    loggerSpy = spyOn(TestBed.get(InternalLoggerService), 'log');
  });

  it('should directly log error when seetup provider is initialized', () => {
    setupConfigProviderSpy.version = '1.0.0';
    assertJsError();
  });

  it('should log promise rejection when seetup provider is initialized', () => {
    setupConfigProviderSpy.version = '1.0.0';
    const setupProviderConfigReceived: jasmine.Spy = (setupConfigProviderSpy as any).subscribeForConfigurationReceived;
    setupProviderConfigReceived.and.callFake((callback: Function) => {
      callback();
    });
    assertJsError();
  });

  it('should directly log promise rejection when seetup provider is initialized', () => {
    setupConfigProviderSpy.version = '1.0.0';
    assertPromiseRejection();
  });

  it('should log promise rejection when seetup provider is initialized', () => {
    const setupProviderConfigReceived: jasmine.Spy = (setupConfigProviderSpy as any).subscribeForConfigurationReceived;
    setupProviderConfigReceived.and.callFake((callback: Function) => {
      callback();
    });
    assertPromiseRejection();
  });

  function assertJsError(): void {
    const thrown: Error = new Error('type error');
    globalErrorHandler.handleError(thrown);
    const logArgs: LogMessageEntity = loggerSpy.calls.mostRecent().args[0];
    expect(logArgs.type).toBe(LogType.CONVERSION);
    const error: any = logArgs.message;
    expect(error.message).toBe('type error');
    expect(error.errorType).toBe('ERROR');
    // IE fails here, because there is no stack when the error is not explicitly thrown
    expect(error.stack.toString().slice(10)).toBe(thrown.stack.toString().slice(10));
  }

  function assertPromiseRejection(): void {
    const thrown: Error = new Error('type error');
    (thrown as any).promise = 'defined';
    globalErrorHandler.handleError(thrown);
    const logArgs: LogMessageEntity = loggerSpy.calls.mostRecent().args[0];
    expect(logArgs.type).toBe(LogType.CONVERSION);

    const error: any = logArgs.message;
    expect(error.message).toBe('type error');
    expect(error.errorType).toBe('PROMISE_REJECTION');
    expect(error.stack.toString().slice(10)).toBe(thrown.stack.toString().slice(10));
  }
});

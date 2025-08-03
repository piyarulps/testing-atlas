import { CommunicationProvider } from 'internal/src/app/shared/providers/communication.provider';
import { InternalLoggerService } from 'internal/src/app/shared/services/internal-logger.service';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { TestBed } from '@angular/core/testing';
import {
  LogDetails, Logger, LogMessageEntity, LogType,
} from 'hosted-utils';

const ENVIRONMENT = 'test.com';
const INSTANCE_ID = 'instanceIdTest';
const API_KEY = 'apiKeyTest';
const VERSION = '1.0.0';
const LOG_DETAILS: LogDetails = {
  environmentUrl: ENVIRONMENT,
  clientInfo: {
    correlationId: INSTANCE_ID,
    apiKey: API_KEY,
    version: VERSION,
    appName: 'paysafe.checkout',
  },
};
const ERROR_MESSAGE: LogMessageEntity = new LogMessageEntity(LogType.ERROR, 'Error occurred');

describe('[UNIT TEST] InternalLoggerService.', () => {
  let internalLoggerService: InternalLoggerService;

  let loggerLogSpy: jasmine.Spy;

  beforeEach(() => {
    const communication: jasmine.SpyObj<any> = jasmine.createSpyObj('CommunicationProvider', [
      'onConfiguration',
      'sendReady',
    ]);
    const setupConfig: jasmine.SpyObj<any> = jasmine.createSpyObj('SetupConfigProvider', ['dummy']);
    setupConfig.environment = ENVIRONMENT;
    setupConfig.instanceId = INSTANCE_ID;
    setupConfig.apiKey = API_KEY;
    setupConfig.version = VERSION;
    TestBed.configureTestingModule({
      providers: [
        InternalLoggerService,
        { provide: CommunicationProvider, useValue: communication },
        { provide: SetupConfigProvider, useValue: setupConfig },
      ],
    });
    internalLoggerService = TestBed.get(InternalLoggerService);
    loggerLogSpy = spyOn(Logger, 'log').and.stub();
  });

  it('should delegate logging to common logger', () => {
    internalLoggerService.log(ERROR_MESSAGE);
    expect(loggerLogSpy).toHaveBeenCalledWith(ERROR_MESSAGE, LOG_DETAILS);
  });
});

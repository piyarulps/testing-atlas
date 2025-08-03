import * as SDKLogger from 'sdk/logger';
import * as Utilities from 'common/utilities';
import { InternalEvent } from 'common/event-type';
import { ManagedCommunication } from 'common/managed-communication';
import { MessageParticipant } from 'common/message-participant';
import {
  generateGUID, LogDetails, Logger, LogMessageEntity, LogType,
} from 'hosted-utils';

const ERROR_MESSAGE = 'undefined is not constructor';
const INSTANCE_ID = 'test_instance_id';
const ENVIRONMENT_URL = 'www.example.com';

const COMMUNICATION_LOG_MESSAGE = new LogMessageEntity(LogType.ERROR, ERROR_MESSAGE);
const EXPECTED_LOG_DETAILS: LogDetails = {
  environmentUrl: ENVIRONMENT_URL,
  clientInfo: {
    correlationId: INSTANCE_ID,
    apiKey: 'testApiKey',
    version: '1.0.0',
    appName: 'paysafe.js',
  },
};

describe('[UNIT TEST] SDK Logger.', () => {
  let commonLoggerSpy: jasmine.Spy;
  let communicationSendSpy: jasmine.Spy;

  beforeEach(() => {
    commonLoggerSpy = spyOn(Logger, 'log').and.stub();
    communicationSendSpy = spyOn(ManagedCommunication, 'send').and.stub();
    spyOn(Utilities, 'constructLogDetails').and.callFake(
      (instanceId: string, enviromentUrl: string): LogDetails => {
        EXPECTED_LOG_DETAILS.clientInfo.correlationId = instanceId;
        EXPECTED_LOG_DETAILS.environmentUrl = enviromentUrl;
        return EXPECTED_LOG_DETAILS;
      },
    );
  });

  it('should delegate logging to common logger', () => {
    SDKLogger.log(COMMUNICATION_LOG_MESSAGE, INSTANCE_ID, ENVIRONMENT_URL);

    expect(commonLoggerSpy).toHaveBeenCalledWith(COMMUNICATION_LOG_MESSAGE, EXPECTED_LOG_DETAILS);
    expect(communicationSendSpy).not.toHaveBeenCalled();
  });

  it('should send log event when there is error from common and instance id passed', () => {
    commonLoggerSpy.and.throwError('object not parsable');

    SDKLogger.log(COMMUNICATION_LOG_MESSAGE, INSTANCE_ID, ENVIRONMENT_URL);

    expect(commonLoggerSpy).toHaveBeenCalledWith(COMMUNICATION_LOG_MESSAGE, EXPECTED_LOG_DETAILS);
    expect(communicationSendSpy).toHaveBeenCalledWith(
      InternalEvent.Log,
      INSTANCE_ID,
      MessageParticipant.CardNumber,
      COMMUNICATION_LOG_MESSAGE,
    );
  });

  it('should not send log event when there is error from common and instance id undefined', () => {
    commonLoggerSpy.and.throwError('object not parsable');

    SDKLogger.log(COMMUNICATION_LOG_MESSAGE, undefined, ENVIRONMENT_URL);

    expect(commonLoggerSpy).toHaveBeenCalledWith(COMMUNICATION_LOG_MESSAGE, EXPECTED_LOG_DETAILS);
    expect(communicationSendSpy).not.toHaveBeenCalled();
  });

  describe('Logger trace test.', () => {
    beforeAll(() => {
      window.onbeforeunload = (): string =>
        'Oh no!';
    });

    it('trace successfully adds log messages', () => {
      const instanceId = generateGUID();
      let stacktrace = SDKLogger.getStacktrace(instanceId);
      expect(stacktrace.length).toBe(0);

      SDKLogger.trace('test', instanceId);
      stacktrace = SDKLogger.getStacktrace(instanceId);
      expect(stacktrace.length).toBe(1);
      expect(stacktrace[0].message).toBe('test');
    });

    it('trace getStacktrace with multiple messages', () => {
      const instanceId = generateGUID();
      SDKLogger.trace('test2', instanceId);
      SDKLogger.trace('test3', 'anotherId');
      const stacktrace = SDKLogger.getStacktrace(instanceId);
      expect(stacktrace.length).toBe(1);
      expect(stacktrace[0].message).toBe('test2');
    });

    it('should add stacktrace on message event with LoadingLog event', (done: DoneFn) => {
      const mockInstanceId = generateGUID();
      const mockMessage = {
        event: 'LoadingLog',
        instanceId: mockInstanceId,
        message: {
          message: 'test message',
        },
      };
      spyOn(MessageEvent.prototype, 'stopImmediatePropagation').and.callFake(() => {
        const stacktrace = SDKLogger.getStacktrace(mockInstanceId);
        expect(stacktrace.length).toBe(1);
        expect(stacktrace[0].message).toBe('test message');
        done();
      });

      window.postMessage(JSON.stringify(mockMessage), '*');
    });
  });
});

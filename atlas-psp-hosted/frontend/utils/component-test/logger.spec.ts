import { Ajax } from 'component-lib/ajax';
import { LogDetails, Logger } from 'component-lib/logger';
import { LogMessageEntity, LogType } from 'component-lib/log-message-entity';
import { PAYSAFE_CHECKOUT, PAYSAFE_JS, PAYSAFE_REQUEST } from 'component-lib/utilities';

describe('Logger', () => {
  const ENVIRONMENT_URL = 'https://example.com/';
  const LOG_MESSAGE_ERROR = new LogMessageEntity(LogType.ERROR, 'Logging error message.');
  const LOG_MESSAGE_CONVERSION = new LogMessageEntity(LogType.CONVERSION, 'Logging conversion message.');
  const INSTANCE_ID = '123123123123123';
  const API_KEY = 'asdasd123123asdasd';
  const LOG_DETAILS: LogDetails = {
    environmentUrl: ENVIRONMENT_URL,
    clientInfo: {
      correlationId: INSTANCE_ID,
      apiKey: API_KEY,
      version: '$VERSION$',
      appName: 'paysafe.js',
    },
  };

  beforeEach(() => {
    spyOn(Ajax, 'post').and.stub();
  });

  it('should call Ajax post for supplied logMessage for error and instanceId', () => {
    Logger.log(LOG_MESSAGE_ERROR, LOG_DETAILS);

    expect(Ajax.post).toHaveBeenCalledWith(
      `${ENVIRONMENT_URL}js/api/v1/log`,
      preparePayload('error', INSTANCE_ID, API_KEY, LOG_MESSAGE_ERROR.message),
      prepareHeaders(INSTANCE_ID),
      jasmine.any(Function),
    );
  });

  it('should call Ajax post for supplied logMessage for conversion and environmentUrl', () => {
    LOG_DETAILS.clientInfo.correlationId = '';
    LOG_DETAILS.clientInfo.apiKey = '';

    Logger.log(LOG_MESSAGE_CONVERSION, LOG_DETAILS);

    expect(Ajax.post).toHaveBeenCalledWith(
      `${ENVIRONMENT_URL}js/api/v1/log`,
      preparePayload('conversion', '', '', LOG_MESSAGE_CONVERSION.message),
      prepareHeaders(''),
      jasmine.any(Function),
    );
  });

  for (const context of [
    { appName: PAYSAFE_CHECKOUT, prefix: 'checkout/' },
    { appName: PAYSAFE_REQUEST, prefix: 'request/' },
    { appName: PAYSAFE_JS, prefix: 'js/' },
  ]) {
    it(`should call Ajax post with correct url for app: ${context.appName}`, () => {
      LOG_DETAILS.clientInfo.appName = context.appName;

      Logger.log(LOG_MESSAGE_ERROR, LOG_DETAILS);

      expect(Ajax.post).toHaveBeenCalledWith(
        `${ENVIRONMENT_URL + context.prefix}api/v1/log`,
        jasmine.any(String),
        jasmine.anything(),
        jasmine.any(Function),
      );
    });
  }

  function preparePayload(type: string, correlationId: string, apiKey: string, message: string): string {
    return JSON.stringify([
      {
        type,
        clientInfo: {
          correlationId,
          apiKey,
          version: '$VERSION$',
          appName: 'paysafe.js',
        },
        payload: {
          message,
        },
      },
    ]);
  }

  function prepareHeaders(correlationId: string): Ajax.Headers {
    return { correlationId, 'Content-Type': 'application/json; charset=utf-8' };
  }
});

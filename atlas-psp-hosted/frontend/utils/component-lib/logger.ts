import { Ajax } from './ajax';
import { ClientInfo } from './exchange-models';
import { LogMessageEntity, LogType } from './log-message-entity';

type LogRequest = {
  type: string;
  clientInfo: ClientInfo;
  payload: {
    message: any;
  };
};

export type LogDetails = {
  environmentUrl: string;
  clientInfo: ClientInfo;
};

export class Logger {
  private static readonly PREFIX_MAPPING: { [appName: string]: string } = {
    'paysafe.js': 'js/',
    'paysafe.checkout': 'checkout/',
    'paysafe.request': 'request/',
  };

  private static readonly LOGGING_URI = 'api/v1/log';

  public static log(logMessage: LogMessageEntity, logDetails: LogDetails): void {
    const fullLogUrl
      = logDetails.environmentUrl + Logger.PREFIX_MAPPING[logDetails.clientInfo.appName] + Logger.LOGGING_URI;
    const logRequest = Logger.prepareLogRequest(
      LogType[logMessage.type].toLowerCase(),
      logDetails.clientInfo,
      logMessage.message,
    );
    const headers = Logger.prepareHeaders(logDetails.clientInfo.correlationId);
    Ajax.post(fullLogUrl, logRequest, headers, () => {
      /* do nothing */
    });
  }

  private static prepareLogRequest(type: string, clientInfo: ClientInfo, logMessage: any): string {
    const logRequest: LogRequest = {
      type,
      clientInfo,
      payload: {
        message: logMessage,
      },
    };
    return JSON.stringify(new Array<LogRequest>(logRequest));
  }

  private static prepareHeaders(correlationId: string): Ajax.Headers {
    return {
      correlationId,
      'Content-Type': 'application/json; charset=utf-8',
    };
  }
}

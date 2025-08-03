import { Ajax } from "./ajax";
import { ClientInfo } from "./exchange-models";
import { LogMessageEntity, LogType } from "./log-message";

type LogRequest = {
  type: string
  clientInfo: ClientInfo
  message: string
  data: any
};

export type LogDetails = {
  environmentUrl: string,
  clientInfo: ClientInfo
};

export namespace Logger {

  const LOGGING_URI = "/checkout/v2/log";

  export function log(logMessage: LogMessageEntity, logDetails: LogDetails): void {
    let url = logDetails.environmentUrl;
    if (!url) {
      return;
    }
    url = url[url.length - 1] === "/" ? url.slice(0, url.length - 1) : url;
    url = url + LOGGING_URI;
    let logRequest = prepareLogRequest(LogType[logMessage.type].toLowerCase(),
                                       logDetails.clientInfo, logMessage.message, logMessage.data);
    let headers = prepareHeaders(logDetails.clientInfo.correlationId);
    Ajax.post(url, logRequest, headers, (status, data) => { });
  }

  function prepareLogRequest(type: string, clientInfo: ClientInfo, message: string, logData: any): string {
    let logRequest: LogRequest = {
      type,
      clientInfo,
      message,
      data: logData
    };
    return JSON.stringify(new Array<LogRequest>(logRequest));
  }

  function prepareHeaders(correlationId: string): Ajax.Headers {
    return {
      "correlationId": correlationId,
      "Content-Type": "application/json; charset=utf-8"
    };
  }
}

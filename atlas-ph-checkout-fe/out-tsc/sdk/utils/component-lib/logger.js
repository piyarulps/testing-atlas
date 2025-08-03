import { Ajax } from "./ajax";
import { LogType } from "./log-message";
export var Logger;
(function (Logger) {
    const LOGGING_URI = "/checkout/v2/log";
    function log(logMessage, logDetails) {
        let url = logDetails.environmentUrl;
        if (!url) {
            return;
        }
        url = url[url.length - 1] === "/" ? url.slice(0, url.length - 1) : url;
        url = url + LOGGING_URI;
        let logRequest = prepareLogRequest(LogType[logMessage.type].toLowerCase(), logDetails.clientInfo, logMessage.message, logMessage.data);
        let headers = prepareHeaders(logDetails.clientInfo.correlationId);
        Ajax.post(url, logRequest, headers, (status, data) => { });
    }
    Logger.log = log;
    function prepareLogRequest(type, clientInfo, message, logData) {
        let logRequest = {
            type,
            clientInfo,
            message,
            data: logData
        };
        return JSON.stringify(new Array(logRequest));
    }
    function prepareHeaders(correlationId) {
        return {
            "correlationId": correlationId,
            "Content-Type": "application/json; charset=utf-8"
        };
    }
})(Logger || (Logger = {}));
//# sourceMappingURL=logger.js.map
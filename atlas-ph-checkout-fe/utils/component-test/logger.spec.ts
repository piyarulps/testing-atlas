import { Ajax } from "../component-lib/ajax";
import { LogMessageEntity, LogType } from "../component-lib/log-message";
import { LogDetails, Logger } from "../component-lib/logger";

describe("Logger", () => {

  const ENVIRONMENT_URL = "https://example.com/";
  const LOG_MESSAGE_ERROR = new LogMessageEntity(LogType.ERROR, "Logging error message.", {});
  const LOG_MESSAGE_CONVERSION = new LogMessageEntity(LogType.CONVERSION, "Logging conversion message.", {});
  const INSTANCE_ID = "123123123123123";
  const API_KEY = "asdasd123123asdasd";
  const LOG_DETAILS: LogDetails = {
    environmentUrl: ENVIRONMENT_URL,
    clientInfo: {
      correlationId: INSTANCE_ID,
      apiKey: API_KEY,
      version: "$VERSION$",
      appName: "atlas.checkout"
    }
  };

  let ajaxPostSpy: jasmine.Spy;

  beforeEach(() => {
    ajaxPostSpy = spyOn(Ajax, "post").and.stub();
  });

  it("should call Ajax post for supplied logMessage for error and instanceId", () => {

    Logger.log(LOG_MESSAGE_ERROR, LOG_DETAILS);

    expect(Ajax.post).toHaveBeenCalledWith(ENVIRONMENT_URL + "checkout/v2/log",
      preparePayload("error", INSTANCE_ID, API_KEY, LOG_MESSAGE_ERROR.message, {}),
      prepareHeaders(INSTANCE_ID),
      jasmine.any(Function));
  });

  it("should call Ajax post for supplied logMessage for conversion and environmentUrl", () => {
    LOG_DETAILS.clientInfo.correlationId = "";
    LOG_DETAILS.clientInfo.apiKey = "";

    Logger.log(LOG_MESSAGE_CONVERSION, LOG_DETAILS);

    expect(Ajax.post).toHaveBeenCalledWith(ENVIRONMENT_URL + "checkout/v2/log",
      preparePayload("conversion", "", "", LOG_MESSAGE_CONVERSION.message, {}),
      prepareHeaders(""),
      jasmine.any(Function));
  });

  function preparePayload(type: string, correlationId: string, apiKey: string, message: string, data: any): string {
    return JSON.stringify([{
      type: type,
      clientInfo: {
        correlationId: correlationId,
        apiKey: apiKey,
        version: "$VERSION$",
        appName: "atlas.checkout"
      },
      message: message,
      data
    }]);
  }

  function prepareHeaders(correlationId: string): Ajax.Headers {
    return { correlationId: correlationId, "Content-Type": "application/json; charset=utf-8" };
  }
});

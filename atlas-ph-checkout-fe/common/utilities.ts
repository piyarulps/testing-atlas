import { ATLAS_CHECKOUT, LogDetails } from "../utils";

export function constructLogDetails(instanceId: string, environmentUrl: string,
                                    apiKey: string, version: string): LogDetails {
  return {
    environmentUrl,
    clientInfo: {
      correlationId: instanceId,
      apiKey,
      version,
      appName: ATLAS_CHECKOUT
    }
  };
}

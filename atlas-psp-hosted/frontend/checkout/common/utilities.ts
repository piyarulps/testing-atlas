import { LogDetails, PAYSAFE_CHECKOUT } from 'hosted-utils';

export function constructLogDetails(
  instanceId: string,
  environmentUrl: string,
  apiKey: string,
  version: string,
): LogDetails {
  return {
    environmentUrl,
    clientInfo: {
      correlationId: instanceId,
      apiKey,
      version,
      appName: PAYSAFE_CHECKOUT,
    },
  };
}

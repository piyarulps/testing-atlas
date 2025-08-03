import { context } from 'sdk/context';
import { VERSION } from 'common/meta-info';
import { Logger, LogMessageEntity, PAYSAFE_REQUEST } from 'hosted-utils';

export function log(logMessage: LogMessageEntity): void {
  const logDetails = {
    environmentUrl: context.environmentUrl,
    clientInfo: {
      correlationId: context.correlationId,
      apiKey: context.apiKey,
      version: VERSION,
      appName: PAYSAFE_REQUEST,
    },
  };
  Logger.log(logMessage, logDetails);
}

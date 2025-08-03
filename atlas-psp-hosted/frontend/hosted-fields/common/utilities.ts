import { instanceContext } from 'common/instance-context';
import { VERSION } from 'common/meta-info';
import { LogDetails, PAYSAFE_JS } from 'hosted-utils';

export function isEmptyObject(object: Record<string, any>): boolean {
  for (const property in object) {
    if (Object.prototype.hasOwnProperty.call(object, property)) return false;
  }
  return true;
}

/**
 * Adapter function in order to enable setTimeout spy under IE8 and more strict typing
 */
export function setTimeout(handler: Function, timeout: number): void {
  window.setTimeout(handler, timeout);
}

export function constructLogDetails(instanceId?: string, environmentUrl?: string): LogDetails {
  const instance = instanceContext.forInstanceId(instanceId);
  return {
    environmentUrl: environmentUrl || (instance ? instance.environmentUrl : ''),
    clientInfo: {
      correlationId: instanceId || '',
      apiKey: instance ? instance.apiKey : '',
      version: VERSION,
      appName: PAYSAFE_JS,
    },
  };
}

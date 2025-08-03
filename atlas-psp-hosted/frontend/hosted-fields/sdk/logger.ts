import { constructLogDetails } from 'common/utilities';
import { InternalEvent } from 'common/event-type';
import { ManagedCommunication } from 'common/managed-communication';
import { MessageParticipant } from 'common/message-participant';
import { Logger, LogMessageEntity } from 'hosted-utils';

type HostedStackTrace = {
  timestamp: string;
  message: string;
  instanceId?: string;
};

const stacktrace: Array<HostedStackTrace> = new Array<HostedStackTrace>();

if (window.addEventListener) {
  window.addEventListener('message', eventListener, false);
} else if ((window as any).attachEvent) {
  (window as any).attachEvent('onmessage', eventListener);
} else if (window.onmessage === null) {
  window.onmessage = eventListener;
}

export function log(logMessage: LogMessageEntity, instanceId?: string, environmentUrl?: string): void {
  try {
    Logger.log(logMessage, constructLogDetails(instanceId, environmentUrl));
  } catch (error) {
    if (instanceId) {
      ManagedCommunication.send(InternalEvent.Log, instanceId, MessageParticipant.CardNumber, logMessage);
    }
  }
}

export function trace(message: string, instanceId: string): void {
  stacktrace.push({
    timestamp: new Date().toJSON(),
    message,
    instanceId,
  });
}

export function getStacktrace(id: string): Array<HostedStackTrace> {
  return stacktrace
    .filter((stack: HostedStackTrace) =>
      !stack.instanceId || stack.instanceId === id)
    .map(({ instanceId, ...keepAttrs }) =>
      keepAttrs);
}

function eventListener(event: MessageEvent): void {
  try {
    const eventData = JSON.parse(event.data);
    if (eventData.event === InternalEvent[InternalEvent.LoadingLog]) {
      trace(eventData.message.message, eventData.message.instanceId);
      event.stopImmediatePropagation();
    }
  } catch (error) {
    // empty
  }
}

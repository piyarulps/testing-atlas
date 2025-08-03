import { MessageParticipant } from 'common/message-participant';
import { InteractionEvent, InternalEvent } from 'common/event-type';
import { ManagedCommunication, MessageCallback } from 'common/managed-communication';

export const GROUP = 'INTERNAL';

export class SDKCommunication {
  public static add(frame: MessageParticipant, reference: Window): void {
    ManagedCommunication.add(GROUP, frame, reference);
  }

  public static get(frame: MessageParticipant): Window {
    return ManagedCommunication.get(GROUP, frame);
  }

  public static forEach(callback: (frame: MessageParticipant, reference: Window) => void): void {
    ManagedCommunication.forEach(GROUP, callback);
  }

  public static clear(): void {
    ManagedCommunication.clear();
  }

  public static subscribe(event: InternalEvent | InteractionEvent, callback: MessageCallback): void {
    ManagedCommunication.subscribe(event, GROUP, MessageParticipant.SDK, callback);
  }

  public static on(event: InternalEvent | InteractionEvent, callback: MessageCallback): void {
    ManagedCommunication.on(event, GROUP, MessageParticipant.SDK, callback);
  }

  public static send(event: InternalEvent | InteractionEvent, message?: any, callback?: MessageCallback): void {
    ManagedCommunication.send(event, GROUP, MessageParticipant.SDK, message, callback);
  }
}

import { MessageParticipant } from 'common/message-participant';
import { getCommunication, MessageCallback } from 'hosted-utils';
import { InteractionEvent, InternalEvent } from 'common/event-type';

export { MessageCallback };

export class ManagedCommunication {
  private static references: { [group: string]: { [participant: number]: Window } } = {};

  public static add(group: string, frame: MessageParticipant, reference: Window): void {
    const groupReferences = ManagedCommunication.references[group] || (ManagedCommunication.references[group] = {});
    groupReferences[frame] = reference;
  }

  public static get(group: string, frame: MessageParticipant): Window {
    return ManagedCommunication.references[group] && ManagedCommunication.references[group][frame];
  }

  public static forEach(group: string, callback: (frame: MessageParticipant, reference: Window) => void): void {
    const groupReferences = ManagedCommunication.references[group] || {};
    for (const frame in groupReferences) {
      callback(parseInt(frame, 10), groupReferences[frame]);
    }
  }

  public static clear(): void {
    ManagedCommunication.references = {};
  }

  public static send(
    event: InternalEvent | InteractionEvent,
    group: string,
    recipient: MessageParticipant,
    message: any,
    handleReply?: MessageCallback,
  ): boolean {
    const reference = ManagedCommunication.get(group, recipient);
    const eventName = ManagedCommunication.toEventName(event);
    return getCommunication().send(eventName, reference, message, handleReply);
  }

  public static on(
    event: InternalEvent | InteractionEvent,
    group: string,
    from: MessageParticipant,
    fn: MessageCallback,
  ): void {
    const reference = ManagedCommunication.get(group, from);
    const eventName = ManagedCommunication.toEventName(event);
    getCommunication().on(eventName, reference, fn);
  }

  public static subscribe(
    event: InternalEvent | InteractionEvent,
    group: string,
    from: MessageParticipant,
    fn: MessageCallback,
  ): void {
    const reference = ManagedCommunication.get(group, from);
    const eventName = ManagedCommunication.toEventName(event);
    getCommunication().subscribe(eventName, reference, fn);
  }

  private static toEventName(event: InternalEvent | InteractionEvent): string {
    return InternalEvent[event] ? InternalEvent[event] : InteractionEvent[event];
  }
}

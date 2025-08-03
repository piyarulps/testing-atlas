import { MessageCallback } from './communication';

enum SubscriptionType {
  Single,
  Permanent,
}

type MessageCallbackWrapper = { callback: MessageCallback; type: SubscriptionType };
type EventCallback = { eventId: string; callbackWrapper: MessageCallbackWrapper };
type FrameReference = { reference: Window };

class EventSubscriber {
  private static readonly frameCallbacks = new Map<FrameReference, EventCallback[]>();

  public static get(eventId: string, sender: Window): MessageCallbackWrapper[] {
    const frameReference = EventSubscriber.getFrameReference(sender);
    const callbacks = EventSubscriber.frameCallbacks.get(frameReference) || [];
    return callbacks.filter((subscriber) =>
      subscriber.eventId === eventId).map((subscriber) =>
      subscriber.callbackWrapper);
  }

  public static add(eventId: string, sender: Window, callback: MessageCallback, type: SubscriptionType): void {
    const frameReference = EventSubscriber.getFrameReference(sender);
    const callbacks
      = EventSubscriber.frameCallbacks.get(frameReference)
      || EventSubscriber.frameCallbacks.set(frameReference, []).get(frameReference);
    callbacks.push({ eventId, callbackWrapper: { callback, type } });
  }

  public static remove(eventId: string, sender: Window, callback: MessageCallback): void {
    const frameReference = EventSubscriber.getFrameReference(sender);
    const subscribers = EventSubscriber.frameCallbacks.get(frameReference) || [];
    for (let subscriberIndex = subscribers.length - 1; subscriberIndex >= 0; subscriberIndex--) {
      const subscriber = subscribers[subscriberIndex];
      const subscriberEvent = subscriber.eventId;
      const subscriberCallback = subscriber.callbackWrapper.callback;
      if (subscriberEvent === eventId && subscriberCallback === callback) {
        subscribers.splice(subscriberIndex, 1);
      }
    }
    if (subscribers.length < 1) {
      EventSubscriber.frameCallbacks.delete(frameReference);
    }
  }

  public static isKnownSource(sender: Window): boolean {
    const frameReference = EventSubscriber.getFrameReference(sender);
    return EventSubscriber.frameCallbacks.has(frameReference);
  }

  public static removeFrameReference(sender: Window): void {
    const frameReference = EventSubscriber.getFrameReference(sender);
    EventSubscriber.frameCallbacks.delete(frameReference);
  }

  private static getFrameReference(frameReference: Window): FrameReference {
    const reference = Array.from(EventSubscriber.frameCallbacks.keys()).find(
      (frame) =>
        frame.reference === frameReference,
    );
    return reference || { reference: frameReference };
  }
}

export { EventSubscriber, SubscriptionType };

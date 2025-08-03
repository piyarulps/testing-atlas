import { generateGUID } from "./utilities";

interface MessageCallback {
  (message: any, reply?: MessageCallback): void;
}

class PackagedMessage {
  constructor(public message: any, public event: string, public replyEvent: string) { }
}

enum SubscriptionType {
  Single,
  Permanent
}

type MessageCallbackWrapper = { callback: MessageCallback, type: SubscriptionType };
type SenderSubscriber = { frameReference: Window, callbackWrapper: MessageCallbackWrapper }[];

namespace EventSubscriber {
  let eventCallbacks: { [eventId: string]: SenderSubscriber } = {};

  export function get(eventId: string, sender: Window): MessageCallbackWrapper[] {
    const isEdgeBrowser = !(document as any).documentMode && !!(window as any).StyleMedia;
    let callbackWrappers = new Array<MessageCallbackWrapper>();
    let callbacks = eventCallbacks[eventId] || [];
    for (let subscriber of callbacks) {
      try {
        if (subscriber.frameReference === sender) {
          callbackWrappers.push(subscriber.callbackWrapper);
        }
      } catch (error) {
        if (isEdgeBrowser && error.message === "Permission denied") {
          callbackWrappers.push(subscriber.callbackWrapper);
        }
      }
    }
    return callbackWrappers;
  }

  export function add(eventId: string, sender: Window, callback: MessageCallback, type: SubscriptionType): void {
    let callbacks = eventCallbacks[eventId] || (eventCallbacks[eventId] = []);
    callbacks.push({frameReference: sender, callbackWrapper: {callback, type}});
  }

  export function remove(eventId: string, sender: Window, callback: MessageCallback): void {
    let eventSubscribers = eventCallbacks[eventId] || [];
    for (let subscriberIndex = eventSubscribers.length - 1; subscriberIndex >= 0; subscriberIndex--) {
      let eventSubscriber = eventSubscribers[subscriberIndex];
      let subscriberFrame = eventSubscriber.frameReference;
      let subscriberCallback = eventSubscriber.callbackWrapper.callback;
      if (subscriberFrame === sender && subscriberCallback === callback) {
        eventSubscribers.splice(subscriberIndex, 1);
      }
    }
  }

  export function isKnownSource(sender: Window): boolean {
    const isEdgeBrowser = !(document as any).documentMode && !!(window as any).StyleMedia;
    for (let eventId in eventCallbacks) {
      for (let subscriber of eventCallbacks[eventId]) {
        try {
          if (subscriber.frameReference === sender) {
            return true;
          }
        }
        catch (error) {
          // check for Edge browser as it doesn't allow operations on Iframe window with js
          if (isEdgeBrowser && error.message === "Permission denied") {
            return true;
          }
        }
      }
    }
    return false;
  }
}

class Communication {

  constructor() {
    this.addEventListener();
  }

  send(event: string, recipient: Window, message: any, handleReply?: MessageCallback): boolean {
    return this.sendId(generateGUID(), event, recipient, message, handleReply);
  }

  on(event: string, sender: Window, fn: MessageCallback): void {
    EventSubscriber.add(event, sender, fn, SubscriptionType.Single);
  }

  subscribe(event: string, sender: Window, fn: MessageCallback): void {
    EventSubscriber.add(event, sender, fn, SubscriptionType.Permanent);
  }

  private sendId(id: string, event: string, recipient: Window, message: any, handleReply?: MessageCallback): boolean {
    let replyEvent = handleReply ? this.subscribeReplier(id, recipient, handleReply) : undefined;
    let packagedMessage = new PackagedMessage(message, event, replyEvent);
    if (recipient) {
      try {
        recipient.postMessage(JSON.stringify(packagedMessage), "*");
        return true;
      } catch (error) {
        console.log("Error sending message: " + error);
      }
    }
    return false;
  }

  private subscribeReplier(id: string, recipient: Window, handleReply?: MessageCallback): string {
    let callback: MessageCallback = (message) => {
      handleReply(message, this.prepareReply(recipient, id));
      EventSubscriber.remove(id, recipient, callback);
    };
    this.on(id, recipient, callback);
    return id;
  }

  private onMessage(ev: MessageEvent): void {
    let parsedData = {};
    try {
      parsedData = JSON.parse(ev.data);
    }
    catch (exception) {
      return;
    }
    let {event, message, replyEvent} = parsedData as PackagedMessage;
    let sender: any = ev.source;
    let reply = this.prepareReply(sender, replyEvent);

    for (let callbackWrapper of EventSubscriber.get(event, sender)) {
      let callback = callbackWrapper.callback;
      callback.call(null, message, reply);
      if (callbackWrapper.type === SubscriptionType.Single) {
        EventSubscriber.remove(event, sender, callback);
      }
    }
  }

  private addEventListener(): void {
    let onMessageWrapper = (ev: MessageEvent) => {
      if (EventSubscriber.isKnownSource(ev.source as any)) {
        this.onMessage.call(this, ev);
      }
    };

    if (window.addEventListener) {
      window.addEventListener("message", onMessageWrapper, false);
    } else if ((window as any).attachEvent) {
      (window as any).attachEvent("onmessage", onMessageWrapper);
    } else if (window.onmessage === null) {
      window.onmessage = onMessageWrapper;
    }
  }

  private prepareReply(sender: Window, id?: string): MessageCallback {
    return id ? (message, handleReply) => this.sendId(id, id, sender, message, handleReply) : undefined;
  }
}

let communication: Communication;

function getCommunication(): Communication {
  return communication || (communication = new Communication());
}

export { Communication, getCommunication, MessageCallback };

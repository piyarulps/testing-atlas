import { generateGUID } from './utilities';
import { EventSubscriber, SubscriptionType } from './event-subscriber';

interface MessageCallback {
  (message: any, reply?: MessageCallback): void;
}

type PackagedMessage = {
  message: any;
  event: string;
  replyEvent: string;
};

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

  unsubscribeForAllEvents(frameReference: Window): void {
    EventSubscriber.removeFrameReference(frameReference);
  }

  private sendId(id: string, event: string, recipient: Window, message: any, handleReply?: MessageCallback): boolean {
    const replyEvent = handleReply ? this.subscribeReplier(id, recipient, handleReply) : undefined;
    const packagedMessage: PackagedMessage = { message, event, replyEvent };
    if (recipient) {
      try {
        recipient.postMessage(JSON.stringify(packagedMessage), '*');
        return true;
      } catch (error) {
        console.log(`Error sending message: ${error}`);
      }
    }
    return false;
  }

  private subscribeReplier(id: string, recipient: Window, handleReply?: MessageCallback): string {
    const callback: MessageCallback = (message) => {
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
    } catch (exception) {
      return;
    }
    const { event, message, replyEvent } = parsedData as PackagedMessage;
    const sender = ev.source as Window;
    const reply = this.prepareReply(sender, replyEvent);

    for (const callbackWrapper of EventSubscriber.get(event, sender)) {
      const { callback } = callbackWrapper;
      callback.call(null, message, reply);
      if (callbackWrapper.type === SubscriptionType.Single) {
        EventSubscriber.remove(event, sender, callback);
      }
    }
  }

  private addEventListener(): void {
    const onMessageWrapper = (ev: MessageEvent): void => {
      if (EventSubscriber.isKnownSource(ev.source as Window)) {
        this.onMessage.call(this, ev);
      }
    };

    if (window.addEventListener) {
      window.addEventListener('message', onMessageWrapper, false);
    } else if ((window as any).attachEvent) {
      (window as any).attachEvent('onmessage', onMessageWrapper);
    } else if (window.onmessage === null) {
      window.onmessage = onMessageWrapper;
    }
  }

  private prepareReply(sender: Window, id?: string): MessageCallback {
    return id ? (message, handleReply): boolean =>
      this.sendId(id, id, sender, message, handleReply) : undefined;
  }
}

let communication: Communication;

function getCommunication(): Communication {
  if (!communication) {
    communication = new Communication();
  }
  return communication;
}

export { Communication, getCommunication, MessageCallback };

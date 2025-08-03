import { generateGUID } from "./utilities";
class PackagedMessage {
    message;
    event;
    replyEvent;
    constructor(message, event, replyEvent) {
        this.message = message;
        this.event = event;
        this.replyEvent = replyEvent;
    }
}
var SubscriptionType;
(function (SubscriptionType) {
    SubscriptionType[SubscriptionType["Single"] = 0] = "Single";
    SubscriptionType[SubscriptionType["Permanent"] = 1] = "Permanent";
})(SubscriptionType || (SubscriptionType = {}));
var EventSubscriber;
(function (EventSubscriber) {
    let eventCallbacks = {};
    function get(eventId, sender) {
        const isEdgeBrowser = !document.documentMode && !!window.StyleMedia;
        let callbackWrappers = new Array();
        let callbacks = eventCallbacks[eventId] || [];
        for (let subscriber of callbacks) {
            try {
                if (subscriber.frameReference === sender) {
                    callbackWrappers.push(subscriber.callbackWrapper);
                }
            }
            catch (error) {
                if (isEdgeBrowser && error.message === "Permission denied") {
                    callbackWrappers.push(subscriber.callbackWrapper);
                }
            }
        }
        return callbackWrappers;
    }
    EventSubscriber.get = get;
    function add(eventId, sender, callback, type) {
        let callbacks = eventCallbacks[eventId] || (eventCallbacks[eventId] = []);
        callbacks.push({ frameReference: sender, callbackWrapper: { callback, type } });
    }
    EventSubscriber.add = add;
    function remove(eventId, sender, callback) {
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
    EventSubscriber.remove = remove;
    function isKnownSource(sender) {
        const isEdgeBrowser = !document.documentMode && !!window.StyleMedia;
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
    EventSubscriber.isKnownSource = isKnownSource;
})(EventSubscriber || (EventSubscriber = {}));
class Communication {
    constructor() {
        this.addEventListener();
    }
    send(event, recipient, message, handleReply) {
        return this.sendId(generateGUID(), event, recipient, message, handleReply);
    }
    on(event, sender, fn) {
        EventSubscriber.add(event, sender, fn, SubscriptionType.Single);
    }
    subscribe(event, sender, fn) {
        EventSubscriber.add(event, sender, fn, SubscriptionType.Permanent);
    }
    sendId(id, event, recipient, message, handleReply) {
        let replyEvent = handleReply ? this.subscribeReplier(id, recipient, handleReply) : undefined;
        let packagedMessage = new PackagedMessage(message, event, replyEvent);
        if (recipient) {
            try {
                recipient.postMessage(JSON.stringify(packagedMessage), "*");
                return true;
            }
            catch (error) {
                console.log("Error sending message: " + error);
            }
        }
        return false;
    }
    subscribeReplier(id, recipient, handleReply) {
        let callback = (message) => {
            handleReply(message, this.prepareReply(recipient, id));
            EventSubscriber.remove(id, recipient, callback);
        };
        this.on(id, recipient, callback);
        return id;
    }
    onMessage(ev) {
        let parsedData = {};
        try {
            parsedData = JSON.parse(ev.data);
        }
        catch (exception) {
            return;
        }
        let { event, message, replyEvent } = parsedData;
        let sender = ev.source;
        let reply = this.prepareReply(sender, replyEvent);
        for (let callbackWrapper of EventSubscriber.get(event, sender)) {
            let callback = callbackWrapper.callback;
            callback.call(null, message, reply);
            if (callbackWrapper.type === SubscriptionType.Single) {
                EventSubscriber.remove(event, sender, callback);
            }
        }
    }
    addEventListener() {
        let onMessageWrapper = (ev) => {
            if (EventSubscriber.isKnownSource(ev.source)) {
                this.onMessage.call(this, ev);
            }
        };
        if (window.addEventListener) {
            window.addEventListener("message", onMessageWrapper, false);
        }
        else if (window.attachEvent) {
            window.attachEvent("onmessage", onMessageWrapper);
        }
        else if (window.onmessage === null) {
            window.onmessage = onMessageWrapper;
        }
    }
    prepareReply(sender, id) {
        return id ? (message, handleReply) => this.sendId(id, id, sender, message, handleReply) : undefined;
    }
}
let communication;
function getCommunication() {
    return communication || (communication = new Communication());
}
export { Communication, getCommunication };
//# sourceMappingURL=communication.js.map
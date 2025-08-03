import { Communication, getCommunication } from "../component-lib/communication";
import { generateGUID } from "../component-lib/utilities";

describe("Communication", () => {

  describe("[Initialization]", () => {
    it("should register for event listener", () => {
      let registerListener: jasmine.Spy;

      if (window.addEventListener) {
        registerListener = spyOn(window, "addEventListener");
      } else if ((<any>window).attachEvent) {
        registerListener = spyOn(<any>window, "attachEvent");
      }

      new Communication();

      if (!window.onmessage) {
        expect(registerListener).toHaveBeenCalled();
      }
      expect(window.onmessage).toBeDefined();
    });
  });

  describe("[Sending a message]", () => {
    let childFrame: Window;
    let postMessageSpy: jasmine.Spy;

    beforeEach(() => {
      childFrame = jasmine.createSpyObj("Window", ["postMessage"]);
      postMessageSpy = <jasmine.Spy>childFrame.postMessage;
    });

    it("should post a message to given frame reference", () => {
      let successfullySent = getCommunication().send("123", childFrame, null);
      expect(successfullySent).toBeTruthy();
      expect(postMessageSpy).toHaveBeenCalled();
    });

    it("should pack message with supporting info before sending it (NO reply expected)", (done: DoneFn) => {
      let eventId = "some_event_id";

      postMessageSpy.and.callFake((message: string, targetOrigin: string) => {
        expect(targetOrigin).toBe("*");

        let data = JSON.parse(message);
        expect(data.event).toEqual(eventId);
        expect(data.message).toEqual({});
        expect(data.replyEvent).toBeUndefined();
        done();
      });

      getCommunication().send(eventId, childFrame, {});

      expect(postMessageSpy).toHaveBeenCalled();
    });

    it("should log and suppress error on send", () => {
      let consoleLogSpy = spyOn(console, "log").and.stub();
      postMessageSpy.and.throwError("Window detached");

      let isSent = getCommunication().send("some_event_id", childFrame, {});

      expect(postMessageSpy).toHaveBeenCalled();
      expect(consoleLogSpy).toHaveBeenCalled();
      expect(isSent).toBeFalsy();
    });

    it("should pack message with replying event id when reply is expected", (done: DoneFn) => {
      postMessageSpy.and.callFake((message: string, targetOrigin: string) => {
        let data = JSON.parse(message);
        expect(typeof data.replyEvent).toBe("string");
        done();
      });

      getCommunication().send("some_event_id", childFrame, null, () => { });
    });

    it("should subscribe for a reply from recipient", (done: DoneFn) => {
      let sampleReply = {test: "123"};

      let onMessage: Function;
      spyOnAddEventListener((listener: Function) => {
        onMessage = listener;
      });

      let testCommunication = new Communication();
      if (!onMessage) {
        onMessage = window.onmessage;
      }

      postMessageSpy.and.callFake((message: string, targetOrigin: string) => {
        let data = JSON.parse(message);
        if (data.event === "some_event") {
          let replyMessage = JSON.stringify({event: data.replyEvent, message: sampleReply});
          onMessage({data: replyMessage, source: childFrame});
        }
      });

      testCommunication.send("some_event", childFrame, null, (message, sender) => {
        expect(sender).toEqual(jasmine.any(Function));
        expect(message).toEqual(sampleReply);
        done();
      });
    });
  });

  describe("[Receiving a message]", () => {

    let onMessage: Function;
    let testCommunication: Communication;

    beforeEach(() => {
      spyOnAddEventListener((listener: Function) => {
        onMessage = listener;
      });

      testCommunication = new Communication();
      if (!onMessage) {
        onMessage = window.onmessage;
      }
    });

    it("should stop listening for an already received event after single notification subscription", () => {
      testCommunication.on("some_event", window, (message) => {
        expect((<any>message).counter).toEqual(1);
      });

      for (let i = 1; i <= 5; i++) {
        let message = JSON.stringify({
          event: "some_event",
          message: {counter: i}
        });
        onMessage({
          data: message,
          source: window
        });
      }
    });

    it("should receive every sent event after permanent notification subscription", (done: DoneFn) => {
      let sentCount = 5;
      let receivedCount = 0;
      testCommunication.subscribe("permanent_event", window, (messageEvent) => {
        receivedCount++;
      });

      let message = JSON.stringify({event: "permanent_event"});
      for (let i = 1; i <= sentCount; i++) {
        onMessage({
          data: message,
          source: window
        });
      }

      expect(sentCount).toEqual(receivedCount);
      done();
    });

    it("should receive only events that has subscribed for", () => {
      let receivedCount = 0;
      testCommunication.subscribe("target_event", window, (message) => {
        receivedCount++;
        expect((<any>message).name).toBe("target_event");
      });

      let targetMessage = JSON.stringify({
        event: "target_event",
        message: {name: "target_event"}
      });
      onMessage({
        data: targetMessage,
        source: window
      });

      let otherMessage = JSON.stringify({
        event: "other_event",
        message: {name: "other_event"}
      });
      onMessage({
        data: otherMessage,
        source: window
      });

      let differentMessage = JSON.stringify({
        event: "different_event",
        message: {name: "different_event"}
      });
      onMessage({
        data: differentMessage,
        source: window
      });

      expect(receivedCount).toEqual(1);
    });

    it("should be able to reply to a given event", (done: DoneFn) => {
      let childFrame = jasmine.createSpyObj("Window", ["postMessage"]);
      let postMessageSpy = <jasmine.Spy>childFrame.postMessage;
      let sampleReply = {test: "123"};
      let guid = generateGUID();

      testCommunication.on("some_event", childFrame, (messageEvent, reply) => {
        expect(typeof reply).toBe("function");
        reply(sampleReply);
      });

      postMessageSpy.and.callFake((messageEvent: string, targetOrigin: string) => {
        let data = JSON.parse(messageEvent);
        if (data.event === guid) {
          expect(data.message).toEqual(sampleReply);
          done();
        }
      });

      let message = JSON.stringify({
        event: "some_event",
        replyEvent: guid,
        message: {}
      });
      onMessage({
        data: message,
        source: childFrame
      });
    });

    it("should not parse message recivied from unknown source", () => {
      let fakeFrame = jasmine.createSpyObj("Window", ["postMessage"]);
      let fakeLocation = {href: "http://unknown.com/"};
      fakeFrame.location = fakeLocation;
      let message = "invalidMessage";

      expect(function () {
        onMessage({
          data: message,
          source: fakeFrame
        });
      }).not.toThrow();
    });
  });

  function spyOnAddEventListener(grabListener: (listener: Function) => void): void {
    if (window.addEventListener) {
      spyOn(window, "addEventListener").and
        .callFake((type: string, listener: (ev: MessageEvent) => any, useCapture: boolean) => {
          grabListener(listener);
        });
    } else if ((<any>window).attachEvent) {
      spyOn(<any>window, "attachEvent").and
        .callFake((type: string, listener: (ev: MessageEvent) => any) => {
          grabListener(listener);
        });
    }
  }
});

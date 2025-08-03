import { generateGUID } from 'component-lib/utilities';
import { Communication, getCommunication } from 'component-lib/communication';

describe('Communication', () => {
  describe('[Initialization]', () => {
    it('should register for event listener', () => {
      let registerListener: jasmine.Spy;

      if (window.addEventListener) {
        registerListener = spyOn(window, 'addEventListener');
      } else if ((window as any).attachEvent) {
        registerListener = spyOn(window as any, 'attachEvent');
      }

      // eslint-disable-next-line
      new Communication();

      if (!window.onmessage) {
        expect(registerListener).toHaveBeenCalled();
      }
      expect(window.onmessage).toBeDefined();
    });
  });

  describe('[Sending a message]', () => {
    let childFrame: jasmine.SpyObj<Window>;
    let postMessageSpy: jasmine.Spy;

    beforeEach(() => {
      childFrame = jasmine.createSpyObj('Window', ['postMessage']);
      postMessageSpy = childFrame.postMessage;
    });

    it('should post a message to given frame reference', () => {
      const successfullySent = getCommunication().send('123', childFrame, null);
      expect(successfullySent).toBeTruthy();
      expect(postMessageSpy).toHaveBeenCalled();
    });

    it('should pack message with supporting info before sending it (NO reply expected)', (done: DoneFn) => {
      const eventId = 'some_event_id';

      postMessageSpy.and.callFake((message: string, targetOrigin: string) => {
        expect(targetOrigin).toBe('*');

        const data = JSON.parse(message);
        expect(data.event).toEqual(eventId);
        expect(data.message).toEqual({});
        expect(data.replyEvent).toBeUndefined();
        done();
      });

      getCommunication().send(eventId, childFrame, {});

      expect(postMessageSpy).toHaveBeenCalled();
    });

    it('should log and suppress error on send', () => {
      const consoleLogSpy = spyOn(console, 'log').and.stub();
      postMessageSpy.and.throwError('Window detached');

      const isSent = getCommunication().send('some_event_id', childFrame, {});

      expect(postMessageSpy).toHaveBeenCalled();
      expect(consoleLogSpy).toHaveBeenCalled();
      expect(isSent).toBeFalsy();
    });

    it('should pack message with replying event id when reply is expected', (done: DoneFn) => {
      postMessageSpy.and.callFake((message: string) => {
        const data = JSON.parse(message);
        expect(typeof data.replyEvent).toBe('string');
        done();
      });

      getCommunication().send('some_event_id', childFrame, null, () => {
        /* empty funciton */
      });
    });

    it('should subscribe for a reply from recipient', (done: DoneFn) => {
      const sampleReply = { test: '123' };

      let onMessage: Function;
      spyOnAddEventListener((listener: Function) => {
        onMessage = listener;
      });

      const testCommunication = new Communication();
      if (!onMessage) {
        onMessage = window.onmessage;
      }

      postMessageSpy.and.callFake((message: string) => {
        const data = JSON.parse(message);
        if (data.event === 'some_event') {
          const replyMessage = JSON.stringify({ event: data.replyEvent, message: sampleReply });
          onMessage({ data: replyMessage, source: childFrame });
        }
      });

      testCommunication.send('some_event', childFrame, null, (message, sender) => {
        expect(sender).toEqual(jasmine.any(Function));
        expect(message).toEqual(sampleReply);
        done();
      });
    });
  });

  describe('[Receiving a message]', () => {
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

    it('should stop listening for an already received event after single notification subscription', () => {
      testCommunication.on('other_event', window, () => {
        /* empty function */
      });
      testCommunication.on('some_event', window, (message) => {
        expect(message.counter).toEqual(1);
      });

      for (let i = 1; i <= 5; i++) {
        const message = JSON.stringify({
          event: 'some_event',
          message: { counter: i },
        });
        onMessage({
          data: message,
          source: window,
        });
      }
    });

    it('should receive every sent event after permanent notification subscription', (done: DoneFn) => {
      const sentCount = 5;
      let receivedCount = 0;
      testCommunication.subscribe('permanent_event', window, () => {
        receivedCount++;
      });

      const fakeMessage = JSON.stringify({ event: 'permanent_event' });
      for (let i = 1; i <= sentCount; i++) {
        onMessage({
          data: fakeMessage,
          source: window,
        });
      }

      expect(sentCount).toEqual(receivedCount);
      done();
    });

    it('should receive only events that has subscribed for', () => {
      let receivedCount = 0;
      testCommunication.subscribe('target_event', window, (message) => {
        receivedCount++;
        expect(message.name).toBe('target_event');
      });

      const targetMessage = JSON.stringify({
        event: 'target_event',
        message: { name: 'target_event' },
      });
      onMessage({
        data: targetMessage,
        source: window,
      });

      const otherMessage = JSON.stringify({
        event: 'other_event',
        message: { name: 'other_event' },
      });
      onMessage({
        data: otherMessage,
        source: window,
      });

      const differentMessage = JSON.stringify({
        event: 'different_event',
        message: { name: 'different_event' },
      });
      onMessage({
        data: differentMessage,
        source: window,
      });

      expect(receivedCount).toEqual(1);
    });

    it('should be able to reply to a given event', (done: DoneFn) => {
      const childFrame = jasmine.createSpyObj('Window', ['postMessage']);
      const postMessageSpy = childFrame.postMessage;
      const sampleReply = { test: '123' };
      const guid = generateGUID();

      testCommunication.on('some_event', childFrame, (message, reply) => {
        expect(typeof reply).toBe('function');
        reply(sampleReply);
      });

      postMessageSpy.and.callFake((message: string) => {
        const data = JSON.parse(message);
        if (data.event === guid) {
          expect(data.message).toEqual(sampleReply);
          done();
        }
      });

      const fakeMessage = JSON.stringify({
        event: 'some_event',
        replyEvent: guid,
        message: {},
      });
      onMessage({
        data: fakeMessage,
        source: childFrame,
      });
    });

    it('should not parse message recivied from unknown source', () => {
      const fakeFrame = jasmine.createSpyObj('Window', ['postMessage']);
      const fakeLocation = { href: 'http://unknown.com/' };
      fakeFrame.location = fakeLocation;
      const message = 'invalidMessage';

      expect(() => {
        onMessage({
          data: message,
          source: fakeFrame,
        });
      }).not.toThrow();
    });
  });

  describe('[Unsubscribe for all events]', () => {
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

    it('should remove frame reference', () => {
      const callback = jasmine.createSpy('callback');
      testCommunication.subscribe('some_event', window, callback);

      const message = JSON.stringify({
        event: 'some_event',
        message: 'some_message',
      });
      onMessage({
        data: message,
        source: window,
      });

      testCommunication.unsubscribeForAllEvents(window);

      onMessage({
        data: message,
        source: window,
      });
      expect(callback).toHaveBeenCalledTimes(1);
    });
  });

  function spyOnAddEventListener(grabListener: (listener: Function) => void): void {
    if (window.addEventListener) {
      spyOn(window, 'addEventListener').and.callFake((type: string, listener: (ev: MessageEvent) => any) => {
        grabListener(listener);
      });
    } else if ((window as any).attachEvent) {
      spyOn(window as any, 'attachEvent').and.callFake((type: string, listener: (ev: MessageEvent) => any) => {
        grabListener(listener);
      });
    }
  }
});

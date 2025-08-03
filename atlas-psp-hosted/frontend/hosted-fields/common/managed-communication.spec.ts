import { FieldType } from 'common/field-type';
import { ManagedCommunication } from 'common/managed-communication';
import { getCommunication, MessageCallback } from 'hosted-utils';
import { InteractionEvent, InternalEvent } from 'common/event-type';
import { MessageParticipant, MessageParticipantUtils } from 'common/message-participant';

describe('[UNIT TEST] Managed communication.', () => {
  describe('message participant', () => {
    it('should resolve from field type', () => {
      const participant = MessageParticipantUtils.fromFieldType(FieldType.ExpiryDate);

      expect(participant).toBe(MessageParticipant.ExpiryDate);
    });

    it('should resolve to undefined from unmapped field type', () => {
      const participant = MessageParticipantUtils.fromFieldType(999);

      expect(participant).toBeUndefined();
    });

    it('should resolve to field type', () => {
      const field = MessageParticipantUtils.toFieldType(MessageParticipant.Cvv);

      expect(field).toBe(FieldType.Cvv);
    });

    it('should resolve to undefined to unmapped field type', () => {
      const field = MessageParticipantUtils.toFieldType(MessageParticipant.SDK);

      expect(field).toBeUndefined();
    });
  });

  describe('participant manipulation', () => {
    afterEach(() => {
      ManagedCommunication.clear();
    });

    it('should be able to populate reference', () => {
      ManagedCommunication.add('default', MessageParticipant.ExpiryMonth, window);

      const reference = ManagedCommunication.get('default', MessageParticipant.ExpiryMonth);

      expect(reference).toBe(window);
    });

    it('should return undefined for not registered group', () => {
      ManagedCommunication.add('default', MessageParticipant.ExpiryMonth, window);

      const reference = ManagedCommunication.get('not_registered', MessageParticipant.ExpiryMonth);

      expect(reference).toBeUndefined();
    });

    it('should return undefined for not registered frame from registered group', () => {
      ManagedCommunication.add('default', MessageParticipant.ExpiryMonth, window);

      const reference = ManagedCommunication.get('default', MessageParticipant.Cvv);

      expect(reference).toBeUndefined();
    });

    it('should be able to iterate over group', () => {
      const references = new Array<Window>();
      references[MessageParticipant.CardNumber] = null;
      references[MessageParticipant.ExpiryDate] = undefined;
      references[MessageParticipant.SDK] = window;

      ManagedCommunication.add('default', MessageParticipant.CardNumber, null);
      ManagedCommunication.add('default', MessageParticipant.ExpiryYear, undefined);
      ManagedCommunication.add('default', MessageParticipant.SDK, window);

      let invocationCount = 0;
      ManagedCommunication.forEach('default', (frame: MessageParticipant, reference: Window) => {
        expect(references[frame]).toBe(reference);
        invocationCount += 1;
      });

      expect(invocationCount).toBe(3);
    });

    it('should not invoke callback on iteration of not registered group', () => {
      ManagedCommunication.add('default', MessageParticipant.SDK, window);

      ManagedCommunication.forEach('not_registered', () => {
        fail("for each callback shouldn't have been invoked");
      });
    });
  });

  describe('event manipulation', () => {
    beforeAll(() => {
      ManagedCommunication.add('default', MessageParticipant.Cvv, window);
    });

    afterAll(() => {
      ManagedCommunication.clear();
    });

    it('should proxy send', () => {
      const communicationSendSpy = spyOn(getCommunication(), 'send').and.stub();

      ManagedCommunication.send(InternalEvent.Log, 'default', MessageParticipant.Cvv, 'test', () => { /* empty function */ });

      expect(communicationSendSpy).toHaveBeenCalledWith(
        InternalEvent[InternalEvent.Log],
        window,
        'test',
        jasmine.any(Function),
      );
    });

    it('should proxy send without reply handler when it is not passed', () => {
      const communicationSendSpy = spyOn(getCommunication(), 'send').and.stub();

      ManagedCommunication.send(InternalEvent.Log, 'default', MessageParticipant.Cvv, 'test');

      expect(communicationSendSpy).toHaveBeenCalledWith(InternalEvent[InternalEvent.Log], window, 'test', undefined);
    });

    it('should proxy send and invoke reply handler on response', (done: DoneFn) => {
      spyOn(getCommunication(), 'send').and.callFake(
        (eventName: string, reference: Window, message: any, reply: MessageCallback) => {
          reply('result', undefined);
          return true;
        },
      );

      const replyHandler = (response: any): void => {
        expect(response).toBe('result');
        done();
      };

      ManagedCommunication.send(InternalEvent.Log, 'default', MessageParticipant.Cvv, 'test', replyHandler);
    });

    it('should proxy on', () => {
      const communicationOnSpy = spyOn(getCommunication(), 'on').and.stub();

      ManagedCommunication.on(InteractionEvent.Blur, 'default', MessageParticipant.Cvv, () => { /* empty function */ });

      expect(communicationOnSpy).toHaveBeenCalledWith(
        InteractionEvent[InteractionEvent.Blur],
        window,
        jasmine.any(Function),
      );
    });

    it('should proxy on and invoke callback on event', (done: DoneFn) => {
      spyOn(getCommunication(), 'on').and.callFake(
        (eventName: string, reference: Window, msgCallback: MessageCallback) => {
          msgCallback('event_occurance');
        },
      );

      const callback = (message: any): void => {
        expect(message).toBe('event_occurance');
        done();
      };

      ManagedCommunication.on(InteractionEvent.Blur, 'default', MessageParticipant.Cvv, callback);
    });

    it('should proxy subscribe', () => {
      const communicationSubscribeSpy = spyOn(getCommunication(), 'subscribe').and.stub();

      ManagedCommunication.subscribe(InteractionEvent.Focus, 'default', MessageParticipant.Cvv, () => { /* empty function */ });

      expect(communicationSubscribeSpy).toHaveBeenCalledWith(
        InteractionEvent[InteractionEvent.Focus],
        window,
        jasmine.any(Function),
      );
    });
  });
});

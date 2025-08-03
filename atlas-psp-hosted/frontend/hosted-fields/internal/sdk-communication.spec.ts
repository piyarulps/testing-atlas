import { InternalEvent } from 'common/event-type';
import { ManagedCommunication } from 'common/managed-communication';
import { MessageParticipant } from 'common/message-participant';
import { SDKCommunication } from 'internal/sdk-communication';

const GROUP = 'INTERNAL';

describe('[UNIT TEST] SDK communication.', () => {
  it('should proxy add', () => {
    const managedCommunicationAddSpy = spyOn(ManagedCommunication, 'add').and.stub();

    SDKCommunication.add(MessageParticipant.CardNumber, window);

    expect(managedCommunicationAddSpy).toHaveBeenCalledWith(GROUP, MessageParticipant.CardNumber, window);
  });

  it('should proxy get', () => {
    const managedCommunicationGetSpy = spyOn(ManagedCommunication, 'get').and.returnValue(window);

    const reference = SDKCommunication.get(MessageParticipant.Cvv);

    expect(reference).toBe(window);
    expect(managedCommunicationGetSpy).toHaveBeenCalledWith(GROUP, MessageParticipant.Cvv);
  });

  it('should proxy forEach', () => {
    const managedCommunicationForEachSpy = spyOn(ManagedCommunication, 'forEach').and.stub();
    const callback = (): void => { /* empty function */ };

    SDKCommunication.forEach(callback);

    expect(managedCommunicationForEachSpy).toHaveBeenCalledWith(GROUP, callback);
  });

  it('should proxy clear', () => {
    const managedCommunicationClearSpy = spyOn(ManagedCommunication, 'clear').and.stub();

    SDKCommunication.clear();

    expect(managedCommunicationClearSpy).toHaveBeenCalled();
  });

  it('should proxy subscribe', () => {
    const managedCommunicationSubscribeSpy = spyOn(ManagedCommunication, 'subscribe').and.stub();
    const messageCallback = (): void => { /* empty function */ };

    SDKCommunication.subscribe(InternalEvent.FrameReady, messageCallback);

    expect(managedCommunicationSubscribeSpy).toHaveBeenCalledWith(
      InternalEvent.FrameReady,
      GROUP,
      MessageParticipant.SDK,
      messageCallback,
    );
  });

  it('should proxy on', () => {
    const managedCommunicationOnSpy = spyOn(ManagedCommunication, 'on').and.stub();
    const messageCallback = (): void => { /* empty function */ };

    SDKCommunication.on(InternalEvent.CardPatternsLoaded, messageCallback);

    expect(managedCommunicationOnSpy).toHaveBeenCalledWith(
      InternalEvent.CardPatternsLoaded,
      GROUP,
      MessageParticipant.SDK,
      messageCallback,
    );
  });

  it('should proxy send', () => {
    const managedCommunicationSendSpy = spyOn(ManagedCommunication, 'send').and.stub();
    const message = 'sample_message';
    const callback = (): void => { /* empty function */ };

    SDKCommunication.send(InternalEvent.Log, message, callback);

    expect(managedCommunicationSendSpy).toHaveBeenCalledWith(
      InternalEvent.Log,
      GROUP,
      MessageParticipant.SDK,
      message,
      callback,
    );
  });
});

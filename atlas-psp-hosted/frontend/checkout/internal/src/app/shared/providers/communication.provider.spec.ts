import { CommunicationProvider } from 'internal/src/app/shared/providers/communication.provider';
import { getCommunication } from 'hosted-utils';
import { TestBed } from '@angular/core/testing';

describe('[UNIT TEST] CommunicationProvider.', () => {
  const callback: any = (): void => { /** Empty Function */ };

  let communicationProvider: CommunicationProvider;

  let communicationOnSpy: jasmine.Spy;
  let communicationSubscribeSpy: jasmine.Spy;
  let communicationSendSpy: jasmine.Spy;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [CommunicationProvider],
    });

    communicationProvider = TestBed.get(CommunicationProvider);

    communicationOnSpy = spyOn(getCommunication(), 'on').and.stub();
    communicationSubscribeSpy = spyOn(getCommunication(), 'subscribe').and.stub();
    communicationSendSpy = spyOn(getCommunication(), 'send').and.stub();
  });

  it('should register for correct event when on configuration is called', () => {
    communicationProvider.onConfiguration(callback);

    expect(communicationOnSpy).toHaveBeenCalledWith('Configuration', window.parent, callback);
  });

  it('should register for correct event when on flow control close is called', () => {
    communicationProvider.onFlowControlClose(callback);

    expect(communicationOnSpy).toHaveBeenCalledWith('FlowControlClose', window.parent, callback);
  });

  it('should register for correct event when subscribe flow control success is called', () => {
    communicationProvider.subscribeFlowControlSuccess(callback);

    expect(communicationSubscribeSpy).toHaveBeenCalledWith('FlowControlSuccess', window.parent, callback);
  });

  it('should register for correct event when subscribe flow control failure is called', () => {
    communicationProvider.subscribeFlowControlFailure(callback);

    expect(communicationSubscribeSpy).toHaveBeenCalledWith('FlowControlFailure', window.parent, callback);
  });

  it('should send correct event when send close is called', () => {
    communicationProvider.sendClose();

    expect(communicationSendSpy).toHaveBeenCalledWith('Close', window.parent, undefined);
  });

  it('should send correct event when send loaded is called', () => {
    communicationProvider.sendLoaded();

    expect(communicationSendSpy).toHaveBeenCalledWith('Loaded', window.parent, undefined);
  });

  it('should send correct event when send tokenization result is called', () => {
    const token = 'Token123';

    communicationProvider.sendTokenizationResult(null, token, 'Cards', null, null);

    expect(communicationSendSpy).toHaveBeenCalledWith('TokenizationResult', window.parent, {
      error: null,
      token,
      paymentMethod: 'Cards',
      saveInstrument: null,
      setInstrumentAsDefault: null,
    });
  });

  it('should send correct save card and set as default card values when send tokenization result is called', () => {
    const token = 'Token123';

    communicationProvider.sendTokenizationResult(null, token, 'Cards', true, true);

    expect(communicationSendSpy).toHaveBeenCalledWith('TokenizationResult', window.parent, {
      error: null,
      token,
      paymentMethod: 'Cards',
      saveInstrument: true,
      setInstrumentAsDefault: true,
    });
  });
});

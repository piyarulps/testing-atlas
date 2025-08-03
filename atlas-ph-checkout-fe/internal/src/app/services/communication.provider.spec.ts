import { TestBed } from '@angular/core/testing';
import { getCommunication } from '../../../../utils';
import { CommunicationProvider } from './communication.provider';
import { EVENT_TYPES, EventService } from './event.service';

describe('Communication provider', () => {
  let communicationProvider: CommunicationProvider;

  let communicationSubscribeSpy: jasmine.Spy;
  let communicationSendSpy: jasmine.Spy;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [CommunicationProvider, EventService]
    });

    communicationProvider = TestBed.get(CommunicationProvider);

    communicationSubscribeSpy = spyOn(
      getCommunication(),
      'subscribe'
    ).and.stub();
    communicationSendSpy = spyOn(getCommunication(), 'send').and.stub();
  });

  it('should register for correct event when on configuration is called', () => {
    let callback = () => {};

    communicationProvider.onConfiguration(callback);

    expect(communicationSubscribeSpy).toHaveBeenCalledWith(
      'Configuration',
      parent,
      callback
    );
  });

  it('should register for correct event when on flow control close is called', () => {
    let callback = () => {};

    communicationProvider.onFlowControlClose(callback);

    expect(communicationSubscribeSpy).toHaveBeenCalledWith(
      'FlowControlClose',
      parent,
      callback
    );
  });

  it('should register for correct event when subscribe flow control success is called', () => {
    let callback = () => {};

    communicationProvider.subscribeFlowControlSuccess(callback);

    expect(communicationSubscribeSpy).toHaveBeenCalledWith(
      'FlowControlSuccess',
      parent,
      callback
    );
  });

  it('should register for correct event when subscribe flow control failure is called', () => {
    let callback = () => {};

    communicationProvider.subscribeFlowControlFailure(callback);

    expect(communicationSubscribeSpy).toHaveBeenCalledWith(
      'FlowControlFailure',
      parent,
      callback
    );
  });

  it('should send correct event when send close is called', () => {
    communicationProvider.sendClose();

    expect(communicationSendSpy).toHaveBeenCalledWith(
      'Close',
      parent,
      undefined
    );
  });

  it('should send correct status when send payment handle status is called', () => {
    const testStatus = 'testStatus';
    communicationProvider.sendPaymentHandleStatus(testStatus);
    expect(communicationSendSpy).toHaveBeenCalledWith(
      testStatus,
      parent,
      undefined
    );
  });

  it('should send correct event when send loaded is called', () => {
    communicationProvider.sendLoaded();

    expect(communicationSendSpy).toHaveBeenCalledWith(
      'Loaded',
      parent,
      undefined
    );
  });

  it('should send correct event when payment handle payable is called', () => {
    let paymentHandle = {
      paymentHandleToken: 'token123',
      paymentType: 'CARD',
      customerOperation: 'ADD',
      amount: 1500,
      transactionType: 'PAYMENT'
    };
    const emitSpy = spyOn(TestBed.get(EventService), 'emit');
    communicationProvider.sendPaymentHandlePayable(null, paymentHandle);

    expect(emitSpy).toHaveBeenCalledWith({
      type: EVENT_TYPES.PAYMENT_SUCCESS,
      data: null
    });
    expect(communicationSendSpy).toHaveBeenCalledWith(
      'TokenizationResult',
      parent,
      {
        error: null,
        paymentHandleToken: paymentHandle.paymentHandleToken,
        paymentMethod: paymentHandle.paymentType,
        customerOperation: paymentHandle.customerOperation,
        amount: paymentHandle.amount,
        transactionType: paymentHandle.transactionType
      }
    );
  });
});

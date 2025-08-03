import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { ApiService } from './api.service';
import { CommunicationProvider } from './communication.provider';
import { ConfigService } from './config.service';
import { EVENT_TYPES, EventService } from './event.service';
import { PaymentHandleService } from './payment-handle.service';
import { SetupConfigProvider } from './setup-config.provider';
import { UtilService } from './util.service';

class AsyncExpectionCapturer {
  timeout = 1000 * 60;
  actionsCount = 0;
  totalActionsCount = 0;
  callback: () => void;

  constructor(
    totalActionsCount: number,
    callback: () => void,
    timeout?: number
  ) {
    this.totalActionsCount = totalActionsCount;
    this.callback = callback;
    this.timeout = timeout || this.timeout;
    this.init();
  }

  private init() {
    const timer = setInterval(() => {
      if ((this.actionsCount = this.totalActionsCount)) {
        clearInterval(timer);
        this.callback();
      }
    }, 1000);
    setTimeout(() => {
      clearInterval(timer);
      expect(false).toEqual(true);
      this.callback();
    }, this.timeout);
  }

  capture() {
    ++this.actionsCount;
  }
}

describe('PaymentHandleService', () => {
  let setupConfigSpy: any;
  let handleService: PaymentHandleService;
  let apiServiceStub = {
    request: () => {}
  };
  const payload = {
    billingDetails: {
      country: 'US',
      state: 'CA'
    }
  };

  beforeEach(() => {
    setupConfigSpy = jasmine.createSpyObj('SetupConfigProvider', ['amount']);
    const communicationProviderObj = jasmine.createSpyObj(
      'CommunicationProvider',
      ['sendPaymentHandleStatus']
    );
    TestBed.configureTestingModule({
      providers: [
        PaymentHandleService,
        { provide: SetupConfigProvider, useValue: setupConfigSpy },
        { provide: ApiService, useValue: apiServiceStub },
        ConfigService,
        EventService,
        { provide: CommunicationProvider, useValue: communicationProviderObj },
        UtilService
      ]
    });
    handleService = TestBed.get(PaymentHandleService);
    TestBed.get(ConfigService).setEnvironmentUrl('');
  });

  it('should throw errors in case of invalid payloads', (done) => {
    const asyncExpectionCapturer = new AsyncExpectionCapturer(2, done);
    const data = {
      paymentType: 'PAYSAFECASH',
      billingDetails: undefined as any
    };
    const apiSerivce = TestBed.get(ApiService) as ApiService;
    const configService = TestBed.get(ConfigService) as ConfigService;
    const setupConfigService = TestBed.get(
      SetupConfigProvider
    ) as SetupConfigProvider;
    const apiServiceSpy = spyOn(apiSerivce, 'request');
    configService.setLiveMode(true);
    configService.setSimulator('EXTERNAL');
    setupConfigService.threeDs = {
      merchantUrl: 'merchantURL',
      messageCategory: 'MSG_CATEGORY',
      authenticationPurpose: 'authenticationPurpose',
      deviceChannel: 'deviceChannel'
    };
    setupConfigService.amount = 0;
    expect(apiServiceSpy).not.toHaveBeenCalled();
    [
      {
        amount: 0,
        billingDetails: null,
        error: 'Please provide valid amount',
        action: 'createPaymentHandle',
        expectationFailureMessage: 'Not validating amount properly'
      },
      {
        amount: 100,
        billingDetails: null,
        error: 'Please provide billing details',
        action: 'createApmPaymentHandle',
        expectationFailureMessage: 'Not validating billingDetails properly'
      },
      {
        amount: 100,
        billingDetails: {},
        error: 'Please provide billing details',
        action: 'createSavedPaymentHandle',
        expectationFailureMessage: 'Not validating billingDetails properly'
      },
      {
        amount: 100,
        billingDetails: {
          country: 'TEST'
        },
        action: 'createPaymentHandleFromSavedPaymentHandle',
        error: 'Please provide valid country in billing details',
        expectationFailureMessage: 'Not validating billingDetails properly'
      }
    ].forEach((expectation) => {
      data.billingDetails = expectation.billingDetails as any;
      setupConfigService.amount = expectation.amount;
      let response = (handleService as any)[expectation.action](data);
      expect(apiServiceSpy).not.toHaveBeenCalled();
      response.subscribe(
        (res: any) => {},
        (err: Error) => {
          expect(err.message === expectation.error).toEqual(
            true,
            expectation.expectationFailureMessage
          );
          asyncExpectionCapturer.capture();
          return throwError(err);
        }
      );
    });
  });

  it('should make api call for creating payment handle in case of valid payload', (done) => {
    const data = {
      paymentType: 'CARD',
      billingDetails: {
        id: 'id',
        country: 'US',
        state: 'CA'
      }
    };
    const apiService = TestBed.get(ApiService) as ApiService;
    const setupConfigProvider = TestBed.get(
      SetupConfigProvider
    ) as SetupConfigProvider;
    const apiServiceSpy = spyOn(apiService, 'request').and.returnValue(
      of({})
    );
    setupConfigProvider.amount = 100;
    setupConfigProvider.threeDs = {
      merchantUrl: 'merchantURL',
      messageCategory: 'MSG_CATEGORY',
      authenticationPurpose: 'authenticationPurpose',
      deviceChannel: 'deviceChannel'
    };
    handleService.createPaymentHandle(data).subscribe((res) => {
      expect(apiServiceSpy).toHaveBeenCalled();
      done();
    });
  });

  it("should make api call for creating payment handle for apm's in case of valid payload otherwise throw error", (done) => {
    let simulator = 'EXTERNAL',
      liveMode = true;
    const data = {
      paymentType: 'CARD',
      billingDetails: {
        id: 'id',
        country: 'US',
        state: 'CA'
      }
    };
    const configService = TestBed.get(ConfigService) as ConfigService;
    const apiService = TestBed.get(ApiService) as ApiService;
    const setupConfigProvider = TestBed.get(
      SetupConfigProvider
    ) as SetupConfigProvider;
    const apiServiceSpy = spyOn(apiService, 'request').and.returnValue(
      of({})
    );
    configService.setSimulator(simulator);
    configService.setLiveMode(liveMode);
    setupConfigProvider.amount = 100;
    setupConfigProvider.threeDs = {
      merchantUrl: 'merchantURL',
      messageCategory: 'MSG_CATEGORY',
      authenticationPurpose: 'authenticationPurpose',
      deviceChannel: 'deviceChannel'
    };
    handleService
      .createApmPaymentHandle(data, {
        heading: 'heading',
        message: 'message',
        details: 'details'
      })
      .subscribe((res) => {
        expect(apiServiceSpy).toHaveBeenCalled();
        done();
      });
    let headers = apiServiceSpy.calls.mostRecent().args[0].headers;
    expect(headers['Live-Mode']).toEqual(liveMode.toString());
    expect(headers.Simulator).toEqual(simulator);
  });

  it('should make api call for creating saved payment handle case of valid payload', (done) => {
    const data = {
      paymentType: 'CARD',
      billingDetails: {
        id: 'id',
        country: 'US',
        state: 'CA'
      }
    };
    const apiService = TestBed.get(ApiService) as ApiService;
    const setupConfigProvider = TestBed.get(
      SetupConfigProvider
    ) as SetupConfigProvider;
    const apiServiceSpy = spyOn(apiService, 'request').and.returnValue(
      of({})
    );
    setupConfigProvider.amount = 100;
    setupConfigProvider.customerId = 'customerId';
    setupConfigProvider.threeDs = {
      merchantUrl: 'merchantURL',
      messageCategory: 'MSG_CATEGORY',
      authenticationPurpose: 'authenticationPurpose',
      deviceChannel: 'deviceChannel'
    };
    handleService.createSavedPaymentHandle(data).subscribe((res) => {
      expect(apiServiceSpy).toHaveBeenCalled();
      done();
    });
    let body = apiServiceSpy.calls.mostRecent().args[0].body;
    expect(body.customerOperation).toEqual('ADD');
    expect(body.singleUseCustomerToken).toEqual('customerId');
  });

  it('should make api call for creating payment handle from saved payment handle in case of valid payload', (done) => {
    const data = {
      paymentType: 'CARD',
      billingDetails: {
        id: 'id',
        country: 'US',
        state: 'CA'
      }
    };
    const apiService = TestBed.get(ApiService) as ApiService;
    const setupConfigProvider = TestBed.get(
      SetupConfigProvider
    ) as SetupConfigProvider;
    const apiServiceSpy = spyOn(apiService, 'request').and.returnValue(
      of({})
    );
    setupConfigProvider.amount = 100;
    setupConfigProvider.customerId = 'customerId';
    setupConfigProvider.threeDs = {
      merchantUrl: 'merchantURL',
      messageCategory: 'MSG_CATEGORY',
      authenticationPurpose: 'authenticationPurpose',
      deviceChannel: 'deviceChannel'
    };
    handleService
      .createPaymentHandleFromSavedPaymentHandle(data)
      .subscribe((res) => {
        expect(apiServiceSpy).toHaveBeenCalled();
        done();
      });
    let body = apiServiceSpy.calls.mostRecent().args[0].body;
    expect(body.singleUseCustomerToken).toEqual('customerId');
  });

  it('should make api call for creating payment handle from saved payment handle in case of invalid payload', (done) => {
    const data = {
      paymentType: 'CARD',
      billingDetails: {
        id: 'id',
        country: 'US',
        state: 'CA'
      }
    };
    const apiService = TestBed.get(ApiService) as ApiService;
    const setupConfigProvider = TestBed.get(SetupConfigProvider) as any;
    const apiServiceSpy = spyOn(apiService, 'request').and.returnValue(
      of({})
    );
    setupConfigProvider.amount = 100;
    setupConfigProvider.customerId = 'customerId';
    setupConfigProvider.threeDss = {
      merchantUrl: 'merchantURL',
      messageCategory: 'MSG_CATEGORY',
      authenticationPurpose: 'authenticationPurpose'
    };
    handleService
      .createPaymentHandleFromSavedPaymentHandle(data)
      .subscribe((res) => {
        expect(apiServiceSpy).toHaveBeenCalled();
        done();
      });
  });

  it('should make api call for payment handle edit in case of valid payload', (done) => {
    const data = {
      paymentType: 'CARD',
      billingDetails: {
        id: 'id',
        country: 'US',
        state: 'CA'
      }
    };
    const apiService = TestBed.get(ApiService) as ApiService;
    const setupConfigProvider = TestBed.get(
      SetupConfigProvider
    ) as SetupConfigProvider;
    const apiServiceSpy = spyOn(apiService, 'request').and.returnValue(
      of({})
    );
    setupConfigProvider.amount = 100;
    setupConfigProvider.customerId = 'customerId';
    setupConfigProvider.threeDs = {
      merchantUrl: 'merchantURL',
      messageCategory: 'MSG_CATEGORY',
      authenticationPurpose: 'authenticationPurpose',
      deviceChannel: 'deviceChannel'
    };
    handleService.editSavedPaymentHandle(data).subscribe((res) => {
      expect(apiServiceSpy).toHaveBeenCalled();
      done();
    });
    let body = apiServiceSpy.calls.mostRecent().args[0].body;
    expect(body.customerOperation).toEqual('EDIT');
    expect(body.singleUseCustomerToken).toEqual('customerId');
  });

  it('should make api call for deleting payment handle', (done) => {
    const data = {
      merchantRefNum: 'merchantRefNum',
      customerOperation: 'DELETE',
      singleUseCustomerToken: 'customerId',
      paymentHandleTokenFrom: 'token',
      paymentType: 'CARD',
      dupCheck: false,
      returnLinks: [
        {
          rel: 'on_completed',
          href: 'https://api.qa.atlas.com/checkout/v2/pages/redirect-success.html',
          method: 'GET'
        },
        {
          rel: 'on_failed',
          href: 'https://api.qa.atlas.com/checkout/v2/pages/redirect-error.html',
          method: 'GET'
        },
        {
          rel: 'default',
          href: 'https://api.qa.atlas.com/checkout/v2/pages/redirect-success.html',
          method: 'GET'
        }
      ]
    };
    const apiService = TestBed.get(ApiService) as ApiService;
    const setupConfigProvider = TestBed.get(
      SetupConfigProvider
    ) as SetupConfigProvider;
    const apiServiceSpy = spyOn(apiService, 'request').and.returnValue(
      of({})
    );
    setupConfigProvider.merchantRefNum = 'merchantRefNum';
    setupConfigProvider.customerId = 'customerId';
    setupConfigProvider.threeDs = {
      merchantUrl: 'merchantURL',
      messageCategory: 'MSG_CATEGORY',
      authenticationPurpose: 'authenticationPurpose',
      deviceChannel: 'deviceChannel'
    };
    handleService
      .deleteSavedPaymentHandle(data.paymentHandleTokenFrom, 'CARD')
      .subscribe((res) => {
        expect(apiServiceSpy).toHaveBeenCalled();
        done();
      });
    let body = apiServiceSpy.calls.mostRecent().args[0].body;
    expect(body).toEqual(data);
  });

  it('should fail the API call if payment handle status received is FAILED', () => {
    const apiService = TestBed.get(ApiService);
    const eventService = TestBed.get(EventService);
    const eventEmitSpy = spyOn(eventService, 'emit').and.callThrough();
    spyOn(apiService, 'request').and.returnValue(
      of({ status: 'FAILED' })
    );
    handleService = TestBed.get(PaymentHandleService);
    const setupConfigProvider = TestBed.get(
      SetupConfigProvider
    ) as SetupConfigProvider;
    setupConfigProvider.threeDs = {
      merchantUrl: 'merchantURL',
      messageCategory: 'MSG_CATEGORY',
      authenticationPurpose: 'authenticationPurpose',
      deviceChannel: 'deviceChannel'
    };
    handleService.createPaymentHandle(payload).subscribe(
      () => {
        expect(true).toEqual(false);
      },
      (error: any) => {
        expect(true).toEqual(true);
        expect(eventEmitSpy).toHaveBeenCalledWith({
          type: EVENT_TYPES.PAYMENT_HANDLE_CREATE_FAILURE,
          data: { paymentType: undefined }
        });
      }
    );
  });

  it('should be able to set and get address', () => {
    handleService.setBillingAddress(payload.billingDetails);
    expect(handleService.getBillingAddress()).toBe(payload.billingDetails);
  });

  it('should make api call to get payment handle status', () => {
    const apiServiceSpy = spyOn(TestBed.get(ApiService), 'request');
    handleService.getPaymentHandleStatus('test-handle-id');
    expect(apiServiceSpy).toHaveBeenCalledTimes(1);
  });
});

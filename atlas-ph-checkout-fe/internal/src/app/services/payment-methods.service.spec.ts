import { TestBed } from '@angular/core/testing';
import { ApiService } from './api.service';
import { ConfigService } from './config.service';
import { PaymentMethodsService } from './payment-methods.service';

describe('PaymentMethodsService', () => {
  let apiServiceSpy: any;

  beforeEach(() => {
    apiServiceSpy = jasmine.createSpyObj('ApiService', ['request']);

    TestBed.configureTestingModule({
      providers: [
        PaymentMethodsService,
        { provide: ApiService, useValue: apiServiceSpy },
        ConfigService
      ]
    });
  });

  it('should call api request', () => {
    const configService = TestBed.get(ConfigService);
    const paymentMethodsService = TestBed.get(PaymentMethodsService);
    const data = 'USD';
    configService.setEnvironmentUrl('');
    paymentMethodsService.fetchPaymentMethods(data);
    expect(apiServiceSpy.request.calls.mostRecent().args[0]).toEqual({
      url: configService.URLS.GET_PAYMENT_METHODS.replace(
        '{currencyCode}',
        data
      ),
      method: 'GET'
    });
  });

  it('should call bin lookup', () => {
    const configService = TestBed.get(ConfigService);
    const paymentMethodsService = TestBed.get(PaymentMethodsService);
    configService.setEnvironmentUrl('');
    paymentMethodsService.getBinLookup('123456', '1234');
    expect(apiServiceSpy.request.calls.mostRecent().args[0]).toEqual({
      url: `${configService.URLS.BIN_LOOKUP}123456?mccCode=1234`,
      method: 'GET'
    });
  });
});

import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { ConfigService } from './config.service';

@Injectable()
export class PaymentMethodsService {
  constructor(
    private apiService: ApiService,
    private configService: ConfigService
  ) {}

  fetchPaymentMethods(currencyCode: string) {
    const url = this.configService.URLS.GET_PAYMENT_METHODS.replace(
      '{currencyCode}',
      currencyCode
    );
    return this.apiService.request({
      url,
      method: 'GET'
    });
  }

  getMerchantPaymentMethodsConfiguration() {
    return this.apiService.request({
      url: this.configService.URLS.GET_MERCHANT_CONFIGURATION,
      method: 'GET'
    });
  }

  getMerchantConfiguration() {
    return this.apiService.request({
      url: this.configService.URLS.FETCH_MERCHANT_CONFIG,
      method: 'GET'
    });
  }

  getBinLookup(bin: string, mcc: string) {
    return this.apiService.request({
      url: `${this.configService.URLS.BIN_LOOKUP}${bin}?mccCode=${mcc}`,
      method: 'GET'
    });
  }
}

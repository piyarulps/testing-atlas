import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { ApiService } from './api.service';
import { ConfigService } from './config.service';

export class SavedCustomerDetails {
  constructor() {}

  id: string;
  customerId: string;
  paymentTypes: string[];
  timeToLiveSeconds: string;
  status: string;
  merchantCustomerId: string;
  locale: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  addresses: SavedAddress[];
  paymentHandles: SavedPaymentHandle[];
}

export class SavedAddress {
  id: string;
  status: string;
  nickName: string;
  street: string;
  street2: string;
  city: string;
  zip: string;
  country: string;
  state: string;
  recipientName: string;
  phone: string;
}

export class SavedPaymentHandle {
  id: string;
  timeToLiveSeconds: string;
  usage: string;
  paymentType: string;
  paymentHandleToken: string;
  card?: SavedCardDetails;
  ach?: SavedACHDetails;
  eft?: SavedEFTDetails;
  billingDetailsId: string;
  billingDetails: any;
  expired?: boolean;
}

export class SavedCardDetails {
  lastDigits: string;
  cardExpiry: CardExpiry;
  holderName: string;
  cardBin: string;
  cardType: string;
  cardImage: string;
  cardCategory: string;
}

export class BaseSavedDirectDebitDetails {
  accountHolderName: string;
  accountNumber: string;
}

export class SavedACHDetails extends BaseSavedDirectDebitDetails {
  routingNumber: string;
  accountType: string;
  payMethod: string;
  lastDigits: string;
}

export class SavedEFTDetails extends BaseSavedDirectDebitDetails {
  transitNumber: string;
  institutionId: string;
  lastDigits: string;
}

export class CardExpiry {
  month: string;
  year: string;
}

@Injectable()
export class CustomerSavedDetailsService {
  constructor(
    private apiService: ApiService,
    private configService: ConfigService
  ) {}

  getCustomerDetails(customerId: string): Observable<SavedCustomerDetails> {
    if (!customerId) {
      return of({
        paymentHandles: [],
        addresses: []
      } as SavedCustomerDetails);
    }
    return this.apiService.request({
      url: this.configService.URLS.SEARCH_CUSTOMER_PROFILE,
      method: 'POST',
      body: {
        singleUseCustomerToken: customerId
      }
    });
  }
}

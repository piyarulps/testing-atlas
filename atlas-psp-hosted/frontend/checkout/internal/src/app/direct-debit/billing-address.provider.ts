import { BillingAddress } from 'internal/src/app/shared/providers/communication.provider';
import { Injectable } from '@angular/core';

@Injectable()
export class BillingAddressProvider {
  private billingAddress: BillingAddress;

  constructor() {
    this.billingAddress = {
      city: '',
      country: '',
      zip: '',
      street: '',
      street2: undefined,
      state: undefined,
    };
  }

  public getBillingAddress(): BillingAddress {
    return this.billingAddress;
  }

  public setBillingAddress(billingAddress: BillingAddress): void {
    this.billingAddress = billingAddress;
  }
}

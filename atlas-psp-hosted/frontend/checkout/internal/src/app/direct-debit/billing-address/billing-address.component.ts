import { BillingAddress } from 'internal/src/app/shared/providers/communication.provider';
import { BillingAddressProvider } from 'internal/src/app/direct-debit/billing-address.provider';
import { ClickProcessingService } from 'internal/src/app/shared/services/click-processing.service';
import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { Route } from 'internal/src/app/routing/routing';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { ValidationService } from 'internal/src/app/direct-debit/validation.service';
import { Component, OnInit } from '@angular/core';
import { ModalState, ModalStateService } from 'internal/src/app/shared/services/modal-state.service';

const FORM_ELEMENT_ID = 'billing-address-form';

const CURRENCY_MAPPING: { [currency: string]: string } = {
  USD: 'US',
  CAD: 'CA',
};

@Component({
  selector: 'direct-debit-billing-address',
  templateUrl: './billing-address.component.html',
  styleUrls: ['../direct-debit.component.scss'],
})
export class BillingAddressComponent implements OnInit {
  readonly COUNTRY_MAPPING: { [country: string]: string } = {
    US: 'United States',
    CA: 'Canada',
  };

  billingAddress: BillingAddress;

  initialBillingAddress: BillingAddress;

  constructor(
    private navigationService: NavigationService,
    private clickProcessingService: ClickProcessingService,
    private validationService: ValidationService,
    private billingAddressProvider: BillingAddressProvider,
    public modalStateService: ModalStateService,
    public setupConfigProvider: SetupConfigProvider,
  ) {}

  ngOnInit(): void {
    this.handleButtonClick();
    this.loadBillingAddress();
  }

  private handleButtonClick(): void {
    this.clickProcessingService.onPayButtonClick(() => {
      if (!this.validationService.areFieldsValid(FORM_ELEMENT_ID)) {
        this.modalStateService.setModalState(ModalState.SHAKE);
      } else {
        this.billingAddressProvider.setBillingAddress(this.billingAddress);
        this.handleAccountDetailsNavigation();
      }
    });
  }

  private handleAccountDetailsNavigation(): void {
    if (this.billingAddress.country === 'US') {
      this.navigationService.navigate(Route.DIRECT_DEBIT_ACH);
    } else if (this.billingAddress.country === 'CA') {
      this.navigationService.navigate(Route.DIRECT_DEBIT_EFT);
    }
  }

  private loadBillingAddress(): void {
    const supportedCountry: string = CURRENCY_MAPPING[this.setupConfigProvider.currency];
    const address: BillingAddress = this.setupConfigProvider.getBillingAddress();
    if (address && address.country === supportedCountry) {
      address.street = address.street || '';
      address.city = address.city || '';
      address.state = undefined;
      address.street2 = undefined;
      this.billingAddress = address;
    } else {
      this.billingAddress = this.billingAddressProvider.getBillingAddress();
      this.billingAddress.country = supportedCountry;
    }

    this.initialBillingAddress = JSON.parse(JSON.stringify(this.billingAddress));
  }
}

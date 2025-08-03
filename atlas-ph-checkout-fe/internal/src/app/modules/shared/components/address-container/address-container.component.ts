import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output
} from '@angular/core';

import { AddressService } from '../../../../services/address.service';
import { ConfigService } from '../../../../services/config.service';
import { EVENT_TYPES, EventService } from '../../../../services/event.service';
import { PaymentHandleService } from './../../../../services/payment-handle.service';
import { SetupConfigProvider } from './../../../../services/setup-config.provider';
import { UtilService } from './../../../../services/util.service';

@Component({
  selector: 'app-address-container',
  templateUrl: 'address-container.component.html',
  styleUrls: ['address-container.component.scss']
})
export class AddressContainerComponent implements OnInit, OnChanges {
  isMobileLayout: boolean = false;
  showAddressManageSection = false;
  addressFormEnabled = false;
  addressListingEnabled = false;
  selectedAddress: any;
  addresses: any[];
  blockEditBillingDetails = false;

  @Input()
  mode = 'create';

  @Input()
  considerMerchantConfig: boolean;

  @Output()
  select: EventEmitter<any> = new EventEmitter();

  constructor(
    private setupConfigProvider: SetupConfigProvider,
    private addressService: AddressService,
    private paymentHandleService: PaymentHandleService,
    private eventService: EventService,
    private configService: ConfigService,
    private utilService: UtilService
  ) {}

  ngOnInit() {
    this.blockEditBillingDetails =
      this.considerMerchantConfig &&
      this.setupConfigProvider.accountConfiguration &&
      this.setupConfigProvider.accountConfiguration &&
      this.setupConfigProvider.accountConfiguration.checkoutConfiguration &&
      this.setupConfigProvider.accountConfiguration.checkoutConfiguration
        .card &&
      this.setupConfigProvider.accountConfiguration.checkoutConfiguration.card
        .blockEditBillingDetails;
    this.isMobileLayout = this.configService.getLayout() === 'mobile';
    this.assignAddresses();
    this.setMode();
    this.registerListeners();
  }

  ngOnChanges() {
    this.setMode();
  }

  private registerListeners() {
    const closeListener =
      this.addressFormAndAddressListingCloseListener.bind(this);
    const eventListener = this.eventListener.bind(this);
    this.addressService.listenForAddressFormClose(closeListener);
    this.addressService.listenForAddressListingClose(closeListener);
    this.addressService.listenForEvents(eventListener);
    this.setupConfigProvider.subscribeForSavedCustomerDetailsReceived(() => {
      this.assignAddresses();
    });
  }

  private eventListener(event: string, data: any) {
    switch (event) {
      case 'show-address-form':
        this.showAddressForm();
        break;
      case 'show-address-listing':
        this.showAddressListing();
        break;
      case 'address-selected':
        this.selectedAddress = data;
        this.paymentHandleService.setBillingAddress(data);
        this.addressService.setSelectedAddress(data);
        this.closeAddress();
        break;
      case 'close-address-form':
      case 'close-address-listing':
        this.addressService.closeCurrentNavigation();
        break;
      case 'close-all':
        this.closeAddress();
        break;
    }
  }

  private addressFormAndAddressListingCloseListener(navigation: string) {
    switch (navigation) {
      case 'address-form':
        this.addressFormEnabled = true;
        this.addressListingEnabled = false;
        break;
      case 'address-listing':
        this.addressFormEnabled = false;
        this.addressListingEnabled = true;
        break;
      default:
        this.addressFormEnabled = false;
        this.addressListingEnabled = false;
        this.closeAddress();
    }
  }

  private setMode() {
    this.addressService.setAddressContainerMode(this.mode);
    this.addressService.setAddressFormMode(this.mode);
  }

  private assignAddresses() {
    this.addresses = this.setupConfigProvider.savedAddresses;
    if (this.addresses.length > 0 && !this.setupConfigProvider.billingAddress) {
      this.selectedAddress = this.addresses[0];
    } else if (this.setupConfigProvider.billingAddress !== undefined) {
      this.selectedAddress = this.setupConfigProvider.billingAddress;
      if (
        this.addresses.length === 0 ||
        this.addresses[0] !== this.selectedAddress
      ) {
        this.addresses.splice(0, 0, this.setupConfigProvider.billingAddress);
      }
    }
    this.addressService.setAddresses(this.addresses);
    this.addressService.setSelectedAddress(this.selectedAddress);
    this.paymentHandleService.setBillingAddress(this.selectedAddress);
  }

  private closeAddress() {
    this.addressFormEnabled = false;
    this.addressListingEnabled = false;
    this.showAddressManageSection = false;
    this.addressService.resetNavigation();
    this.utilService.wkFix(true);
    this.eventService.emit({
      type: EVENT_TYPES.CLOSE_ADDRESS_SECTION,
      data: null
    });
  }

  showAddressListing() {
    this.showAddressManageSection = true;
    this.addressFormEnabled = false;
    this.addressListingEnabled = true;
    this.addressService.addNavigation('address-listing');
    this.utilService.wkFix(false);
    this.eventService.emit({
      type: EVENT_TYPES.MANAGE_ADDRESS,
      data: null
    });
  }

  showAddressForm() {
    this.showAddressManageSection = true;
    this.addressFormEnabled = true;
    this.addressListingEnabled = false;
    this.addressService.addNavigation('address-form');
    this.utilService.wkFix(false);
    this.eventService.emit({
      type: EVENT_TYPES.MANAGE_ADDRESS,
      data: null
    });
  }

  editAddress() {
    this.addressService.setSelectedAddress(this.selectedAddress);
    this.addressService.setAddressFormMode('edit');
    this.addressService.setAddressContainerMode('edit');
    this.showAddressForm();
  }

  addNewAddress() {
    this.addressService.setAddressFormMode('create');
    this.addressService.setAddressContainerMode('create');
    this.showAddressForm();
  }

  getAddressString(address: any): string {
    return this.addressService.getAddressString(address);
  }

  changeAddress() {
    if (!this.addresses.length) {
      this.editAddress();
    } else {
      this.showAddressListing();
    }
  }
}

import { CommonModule } from '@angular/common';
import { Component, Directive, Input } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddressService } from '../../../../services/address.service';
import { EVENT_TYPES, EventService } from '../../../../services/event.service';
import { PaymentHandleService } from '../../../../services/payment-handle.service';
import { SetupConfigProvider } from '../../../../services/setup-config.provider';
import { ConfigService } from './../../../../services/config.service';
import { UtilService } from './../../../../services/util.service';
import { AddressContainerComponent } from './address-container.component';

@Component({
  selector: 'app-address-form',
  template: `<h1>App Address Form</h1>`
})
export class AddNewAddressComponent {}

@Component({
  selector: 'app-address-listing',
  template: `<h1>App address listing</h1>`
})
export class AddressListingComponent {}

@Directive({
  selector: '[tooltip]'
})
export class TooltipDirective {
  @Input('tooltip')
  tooltip: any;

  @Input()
  tooltipPlacement: 'top' | 'bottom' | 'left' | 'right' = 'top';
}

describe('AddressContainer', () => {
  let fixture: ComponentFixture<AddressContainerComponent>;
  let comp: AddressContainerComponent;
  let setupConfigProviderStub = {
    subscribeForSavedCustomerDetailsReceived: function (callback: any) {},
    savedAddresses: [] as any,
    merchanConfiguration: {
      checkoutConfiguration: {
        card: {
          blockEditBillingDetails: false
        }
      }
    },
    accountConfiguration: {
      checkoutConfiguration: {
        card: {
          blockEditBillingDetails: false
        }
      }
    }
  };
  let paymentHandleService = {
    setBillingAddress: function (address: any) {}
  };

  function getNewAddress(
    nickName: string,
    street: string,
    city: string,
    state: string,
    country: string
  ) {
    return {
      id: '',
      status: '',
      nickName: nickName,
      street: street,
      street2: '',
      city: city,
      zip: '',
      country: country,
      state: state,
      recipientName: '',
      phone: ''
    };
  }

  function createDummyAddress() {
    return getNewAddress('add1', 'street', 'city', 'state', 'country');
  }

  let addressService: AddressService;
  let setupConfigProvider: SetupConfigProvider;
  let paymentHandlerService: PaymentHandleService;
  let eventService: EventService;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [CommonModule],
      declarations: [
        AddressListingComponent,
        AddNewAddressComponent,
        AddressContainerComponent,
        TooltipDirective
      ],
      providers: [
        { provide: SetupConfigProvider, useValue: setupConfigProviderStub },
        AddressService,
        ConfigService,
        UtilService,
        { provide: PaymentHandleService, useValue: paymentHandleService },
        EventService
      ]
    })
      .compileComponents()
      .then(() => {
        fixture = TestBed.createComponent(AddressContainerComponent);
        comp = fixture.componentInstance;
        addressService = TestBed.get(AddressService);
        setupConfigProvider = TestBed.get(SetupConfigProvider);
        paymentHandlerService = TestBed.get(PaymentHandleService);
        eventService = TestBed.get(EventService);
      });
  }));

  it('Should be defined', () => {
    expect(comp).toBeDefined();
  });

  it('Should listen for customer details changes', () => {
    let customerDetailsSpy = spyOn(
      setupConfigProvider,
      'subscribeForSavedCustomerDetailsReceived'
    ).and.callThrough();
    comp.ngOnInit();
    expect(comp.addresses.length).toEqual(0);
    expect(comp.selectedAddress).toEqual(undefined);
    expect(addressService.getAddressContainerMode()).toEqual('create');
    expect(addressService.getAddressFormMode()).toEqual('create');
    setupConfigProvider.savedAddresses = <any>[createDummyAddress()];
    customerDetailsSpy.calls.mostRecent().args[0]();
    expect(comp.addresses.length).toEqual(1);
    expect(comp.selectedAddress).toEqual(setupConfigProvider.savedAddresses[0]);
    expect(addressService.getSelectedAddress()).toEqual(comp.selectedAddress);
    expect(addressService.getAddresses()).toEqual(comp.addresses);
  });

  it('Should show merchant sent billing details in place of address when address list is empty', () => {
    const address = createDummyAddress();
    setupConfigProvider.savedAddresses = [];
    setupConfigProvider.billingAddress = address;
    let customerDetailsSpy = spyOn(
      setupConfigProvider,
      'subscribeForSavedCustomerDetailsReceived'
    ).and.callThrough();
    fixture.detectChanges();
    customerDetailsSpy.calls.mostRecent().args[0]();
    expect(comp.addresses.length).toEqual(1);
    expect(comp.selectedAddress).toEqual(address);
    expect(addressService.getSelectedAddress()).toEqual(address);
  });

  it('Should listen for address form and address listing close events', () => {
    comp.ngOnInit();
    addressService.emitEvent('show-address-form');
    addressService.emitEvent('show-address-listing');
    addressService.emitEvent('show-address-form');

    addressService.closeCurrentNavigation();
    expect(comp.addressFormEnabled).toEqual(false);
    expect(comp.addressListingEnabled).toEqual(true);

    addressService.closeCurrentNavigation();
    expect(comp.addressFormEnabled).toEqual(true);
    expect(comp.addressListingEnabled).toEqual(false);

    addressService.closeCurrentNavigation();
    expect(comp.addressFormEnabled).toEqual(false);
    expect(comp.addressListingEnabled).toEqual(false);
  });

  it('Should listen for address related events', () => {
    let address = createDummyAddress();

    comp.ngOnInit();

    addressService.emitEvent('show-address-form');
    expect(comp.addressFormEnabled).toEqual(true);
    expect(comp.addressListingEnabled).toEqual(false);

    addressService.emitEvent('show-address-listing');
    expect(comp.addressFormEnabled).toEqual(false);
    expect(comp.addressListingEnabled).toEqual(true);

    addressService.emitEvent('close-address-listing');
    expect(comp.addressFormEnabled).toEqual(true);
    expect(comp.addressListingEnabled).toEqual(false);

    addressService.emitEvent('close-address-form');
    expect(comp.addressFormEnabled).toEqual(false);
    expect(comp.addressListingEnabled).toEqual(false);

    addressService.emitEvent('close-all');
    expect(comp.addressFormEnabled).toEqual(false);
    expect(comp.addressListingEnabled).toEqual(false);

    spyOn(paymentHandlerService, 'setBillingAddress').and.callThrough();
    spyOn(addressService, 'setSelectedAddress').and.callThrough();
    addressService.emitEvent('address-selected', address);
    expect(comp.selectedAddress).toEqual(address);
    expect(addressService.getSelectedAddress()).toEqual(address);
    expect(paymentHandlerService.setBillingAddress).toHaveBeenCalledWith(
      address
    );
    expect(addressService.setSelectedAddress).toHaveBeenCalledWith(address);
    expect(comp.addressFormEnabled).toEqual(false);
    expect(comp.addressListingEnabled).toEqual(false);
  });

  it('showAddressForm method should render address form', () => {
    comp.ngOnInit();
    spyOn(eventService, 'emit').and.callThrough();
    spyOn(addressService, 'addNavigation');
    comp.showAddressForm();
    fixture.detectChanges();
    expect(
      fixture.debugElement.nativeElement.querySelector('app-address-form')
    ).not.toBeNull();
    expect(
      fixture.debugElement.nativeElement.querySelector('app-address-listing')
    ).toBeNull();
    expect(eventService.emit).toHaveBeenCalledWith({
      type: EVENT_TYPES.MANAGE_ADDRESS,
      data: null
    });
    expect(addressService.addNavigation).toHaveBeenCalledWith('address-form');
  });

  it('showAddressListing method should render address listing form', () => {
    comp.ngOnInit();
    spyOn(eventService, 'emit').and.callThrough();
    spyOn(addressService, 'addNavigation');
    comp.showAddressListing();
    fixture.detectChanges();
    expect(
      fixture.debugElement.nativeElement.querySelector('app-address-form')
    ).toBeNull();
    expect(
      fixture.debugElement.nativeElement.querySelector('app-address-listing')
    ).not.toBeNull();
    expect(eventService.emit).toHaveBeenCalledWith({
      type: EVENT_TYPES.MANAGE_ADDRESS,
      data: null
    });
    expect(addressService.addNavigation).toHaveBeenCalledWith(
      'address-listing'
    );
  });

  it('editAddress method should show address form with edited address', () => {
    let address = createDummyAddress();
    comp.ngOnInit();
    fixture.detectChanges();
    comp.selectedAddress = address;
    comp.editAddress();
    fixture.detectChanges();
    expect(addressService.getSelectedAddress()).toEqual(address);
    expect(addressService.getAddressContainerMode()).toEqual('edit');
    expect(addressService.getAddressFormMode()).toEqual('edit');
    expect(
      fixture.debugElement.nativeElement.querySelector('app-address-form')
    ).not.toBeNull();
  });

  it('addNewAddress method should show new address form', () => {
    comp.ngOnInit();
    comp.addNewAddress();
    fixture.detectChanges();
    expect(addressService.getAddressFormMode()).toEqual('create');
    expect(
      fixture.debugElement.nativeElement.querySelector('app-address-form')
    ).not.toBeNull();
  });

  it('getAddressString method should return string representation of address', () => {
    let address = createDummyAddress();
    expect(comp.getAddressString(address)).toEqual(
      'street, city, state, country'
    );
  });

  it('should hide change link when blockEditBillingDetails is true from config', () => {
    setupConfigProvider.accountConfiguration = {
      checkoutConfiguration: {
        card: {
          blockEditBillingDetails: true
        }
      }
    };
    expect(
      fixture.debugElement.nativeElement.querySelector('edit-billing-block')
    ).toBeNull();
  });

  it('should show change link when blockEditBillingDetails is false from config', () => {
    setupConfigProvider.accountConfiguration = {
      checkoutConfiguration: {
        card: {
          blockEditBillingDetails: false
        }
      }
    };
    expect(
      fixture.debugElement.nativeElement.querySelector('edit-billing-block')
    ).not.toBeTruthy();
  });
});

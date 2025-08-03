import { Directive, Input } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { AddressService } from '../../../../../services/address.service';
import { ConfigService } from './../../../../../services/config.service';
import { AddressListingComponent } from './address-listing.component';

@Directive({
  selector: '[tooltip]'
})
export class TooltipDirective {
  @Input('tooltip')
  tooltip: any;

  @Input()
  tooltipPlacement: 'top' | 'bottom' | 'left' | 'right' = 'top';
}

describe('AddressListingComponent', () => {
  let comp: AddressListingComponent;
  let fixture: ComponentFixture<AddressListingComponent>;
  let addressService: AddressService;

  function createAddress(id: string) {
    return {
      id,
      city: `${id}city`,
      country: `US`,
      state: `CA`,
      zip: `${id}111111`,
      nickName: `${id}home`,
      street1: `${id}street1`,
      street2: `${id}street2`
    };
  }

  function getAddresses() {
    return [
      createAddress('id'),
      createAddress('id1'),
      createAddress('id2'),
      createAddress('id3'),
      createAddress('id4'),
      createAddress('id5'),
      createAddress('id6'),
      createAddress('id7')
    ];
  }

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [AddressListingComponent, TooltipDirective],
      providers: [AddressService, ConfigService]
    })
      .compileComponents()
      .then(() => {
        fixture = TestBed.createComponent(AddressListingComponent);
        comp = fixture.componentInstance;
        addressService = TestBed.get(AddressService);
      });
  }));

  it('Should be defined', () => {
    expect(comp).toBeDefined();
  });

  it('Should render saved addresses properly and if there is selectedAddress then it should be pre selected in the list', () => {
    let addresses = getAddresses().slice(0, 2);
    addressService.setAddresses(addresses);
    addressService.setAddressContainerMode('create');
    addressService.setSelectedAddress(addresses[1]);
    fixture.detectChanges();
    expect(
      fixture.debugElement.nativeElement.querySelector('.pagination')
    ).toBeNull();
    expect(
      fixture.debugElement.nativeElement
        .querySelector('li:nth-child(2)')
        .classList.contains('selected')
    ).toEqual(true);
    let anchorElements = [].slice.call(
      fixture.debugElement.nativeElement.querySelectorAll('a'),
      0
    );
    let foundAddNewAddressLink = false;
    anchorElements.forEach((anchorElement: HTMLAnchorElement) => {
      if (anchorElement.textContent.trim() === 'Add New') {
        foundAddNewAddressLink = true;
      }
    });
    expect(foundAddNewAddressLink).toEqual(true);
    let buttonElements = [].slice.call(
      fixture.debugElement.nativeElement.querySelectorAll('button'),
      0
    );
    let foundBackToPaymentsButton = false;
    buttonElements.forEach((buttonElement: HTMLButtonElement) => {
      if (buttonElement.textContent.trim() === 'Back') {
        foundBackToPaymentsButton = true;
      }
    });
    expect(foundBackToPaymentsButton).toEqual(true);
  });

  it('nextPage method should render next 3 or less saved addresses list based on the remaining saved addresses count', () => {
    let addresses = getAddresses().slice(0, 7);
    addressService.setAddresses(addresses);
    addressService.setAddressContainerMode('create');
    addressService.setSelectedAddress(addresses[1]);
    fixture.detectChanges();
    let anchorElements = [].slice.call(
      fixture.debugElement.nativeElement.querySelectorAll('a'),
      0
    );
    let nextPageLink = anchorElements.filter(
      (v: HTMLAnchorElement) => v.textContent.trim() === 'Next'
    )[0];
    nextPageLink.click();
    fixture.detectChanges();
    expect(
      fixture.debugElement.nativeElement.querySelectorAll('li').length
    ).toEqual(2);
  });

  it('prevPage method should render previous 3 saved addresses', () => {
    let addresses = getAddresses().slice(0, 7);
    addressService.setAddresses(addresses);
    addressService.setAddressContainerMode('create');
    addressService.setSelectedAddress(addresses[1]);
    fixture.detectChanges();
    let anchorElements = [].slice.call(
      fixture.debugElement.nativeElement.querySelectorAll('a'),
      0
    );
    let nextPageLink = anchorElements.filter(
      (v: HTMLAnchorElement) => v.textContent.trim() === 'Next'
    )[0];
    nextPageLink.click();
    fixture.detectChanges();
    expect(
      fixture.debugElement.nativeElement.querySelectorAll('li').length
    ).toEqual(2);
    anchorElements = [].slice.call(
      fixture.debugElement.nativeElement.querySelectorAll('a'),
      0
    );
    let prevPageLink = anchorElements.filter(
      (v: HTMLAnchorElement) => v.textContent.trim() === 'Prev'
    )[0];
    prevPageLink.click();
    fixture.detectChanges();
    expect(
      fixture.debugElement.nativeElement.querySelectorAll('li').length
    ).toEqual(5);
  });

  it('clicking on AddNewAddress link should emit show-address-form event', () => {
    let addresses = getAddresses().slice(0, 5);
    addressService.setAddresses(addresses);
    addressService.setAddressContainerMode('create');
    addressService.setSelectedAddress(addresses[1]);
    fixture.detectChanges();
    let anchorElements = [].slice.call(
      fixture.debugElement.nativeElement.querySelectorAll('a'),
      0
    );
    let addNewAddressFormLink = anchorElements.filter(
      (v: HTMLAnchorElement) => v.textContent.trim() === 'Add New'
    )[0];
    spyOn(addressService, 'emitEvent');
    addNewAddressFormLink.click();
    expect(addressService.emitEvent).toHaveBeenCalledWith('show-address-form');
  });

  it('clicking on Cancel button should emit close-address-listing event', () => {
    let addresses = getAddresses().slice(0, 5);
    addressService.setAddresses(addresses);
    addressService.setAddressContainerMode('edit');
    addressService.setSelectedAddress(addresses[1]);
    fixture.detectChanges();
    let buttonElements = [].slice.call(
      fixture.debugElement.nativeElement.querySelectorAll('button'),
      0
    );
    let backToPaymentsButton = buttonElements.filter(
      (v: HTMLButtonElement) => v.textContent.trim() === 'Back'
    )[0];
    spyOn(addressService, 'emitEvent');
    backToPaymentsButton.click();
    expect(addressService.emitEvent).toHaveBeenCalledWith(
      'close-address-listing'
    );
  });

  it('useAddress method should emit address-selected event', () => {
    let addresses = getAddresses().slice(0, 5);
    addressService.setAddresses(addresses);
    addressService.setAddressContainerMode('edit');
    addressService.setSelectedAddress(addresses[0]);
    fixture.detectChanges();
    fixture.debugElement.nativeElement.querySelector('li:nth-child(2)').click();
    fixture.detectChanges();
    let buttonElements = [].slice.call(
      fixture.debugElement.nativeElement.querySelectorAll('button'),
      0
    );
    let submitButton = buttonElements.filter(
      (v: HTMLButtonElement) => v.textContent.trim() === 'Select'
    )[0];
    spyOn(addressService, 'emitEvent');
    submitButton.click();
    expect(addressService.emitEvent).toHaveBeenCalledWith(
      'address-selected',
      addresses[1]
    );
    expect(addressService.getSelectedAddress().id).toEqual('id1');
  });
});

import { CommonModule } from '@angular/common';
import { DebugElement } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { AddressService } from '../../../../../services/address.service';
import { ConfigService } from '../../../../../services/config.service';
import { EventService } from '../../../../../services/event.service';
import { UtilService } from '../../../../../services/util.service';
import { click, enterInput } from '../../../../../test-helpers/testing-utils';
import { SetupConfigProvider } from './../../../../../services/setup-config.provider';
import { AddressFormComponent } from './address-form.component';

describe('AddressFormComponent', () => {
  let fixture: ComponentFixture<AddressFormComponent>;
  let comp: AddressFormComponent;
  let addressService: AddressService;
  let utilService: UtilService;
  let translate: TranslateService;

  let setupConfig = {
    locale: 'en_US'
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [AddressFormComponent],
      imports: [
        ReactiveFormsModule,
        FormsModule,
        CommonModule,
        TranslateModule.forRoot({})
      ],
      providers: [
        UtilService,
        EventService,
        ConfigService,
        AddressService,
        TranslateService,
        { provide: SetupConfigProvider, useValue: setupConfig }
      ]
    })
      .compileComponents()
      .then(() => {
        fixture = TestBed.createComponent(AddressFormComponent);
        comp = fixture.componentInstance;
        addressService = TestBed.get(AddressService);
        utilService = TestBed.get(UtilService);
        translate = TestBed.get(TranslateService);
      })
      .catch((err) => {
        console.log(err.stack);
      });
  }));

  it('Should be defined', () => {
    expect(comp).toBeDefined();
  });

  it('Should create form on initialization', () => {
    fixture.detectChanges();
    comp.addressForm.setValue({
      nickName: 'nickName',
      street: 'street',
      street2: 'street2',
      city: 'city',
      zip: '12345',
      state: 'CA',
      country: 'US'
    });
    [
      { name: 'nickName', value: 'nickName' },
      { name: 'street', value: 'street' },
      { name: 'street2', value: 'street2' },
      { name: 'city', value: 'city' },
      { name: 'zip', value: '12345' },
      { name: 'state', value: 'CA' },
      { name: 'country', value: 'US' }
    ].forEach((field) => {
      expect(
        fixture.debugElement.nativeElement.querySelector(`#${field.name}`).value
      ).toEqual(field.value);
    });
  });

  it('Should populate valid address in edit mode', () => {
    const address = {
      nickName: 'nickName',
      street: 'street',
      street2: 'street2',
      city: 'city',
      zip: '12345',
      state: 'CA',
      country: 'US'
    };
    addressService.setAddresses([address]);
    addressService.setSelectedAddress(address);
    addressService.setAddressFormMode('edit');
    fixture.detectChanges();
    [
      { name: 'nickName', value: 'nickName' },
      { name: 'street', value: 'street' },
      { name: 'street2', value: 'street2' },
      { name: 'city', value: 'city' },
      { name: 'zip', value: '12345' },
      { name: 'state', value: 'CA' },
      { name: 'country', value: 'US' }
    ].forEach((field) => {
      expect(
        fixture.debugElement.nativeElement.querySelector(`#${field.name}`).value
      ).toEqual(field.value);
    });
    let elements = fixture.debugElement.queryAll(By.css('a'));
    let showAllLinkFound;
    elements.forEach((element: DebugElement) => {
      if (
        element.nativeElement.textContent.trim() ===
        'Choose An Existing Address'
      ) {
        showAllLinkFound = true;
      }
    });
    expect(showAllLinkFound).toEqual(true);
  });

  it('Should not populate invalid address in edit mode', () => {
    const address = null as any;
    addressService.setAddresses([address]);
    addressService.setSelectedAddress(address);
    addressService.setAddressFormMode('edit');
    fixture.detectChanges();
    [
      { name: 'nickName', value: '' },
      { name: 'street', value: '' },
      { name: 'street2', value: '' },
      { name: 'city', value: '' },
      { name: 'zip', value: '' },
      { name: 'state', value: '' },
      { name: 'country', value: '' }
    ].forEach((field) => {
      expect(
        fixture.debugElement.nativeElement.querySelector(`#${field.name}`).value
      ).toEqual(field.value);
    });
    let elements = fixture.debugElement.queryAll(By.css('a'));
    let showAllLinkFound;
    elements.forEach((element: DebugElement) => {
      if (
        element.nativeElement.textContent.trim() ===
        'Choose An Existing Address'
      ) {
        showAllLinkFound = true;
      }
    });
    expect(showAllLinkFound).toEqual(true);
  });

  it('useAddress method should emit valid address value', () => {
    const address = {
      nickName: 'nickName',
      street: 'street',
      street2: 'street2',
      city: 'city',
      zip: '12345',
      state: 'CA',
      country: 'US'
    };
    addressService.setAddresses([address]);
    addressService.setSelectedAddress(address);
    addressService.setAddressFormMode('edit');
    comp.ngOnInit();
    fixture.detectChanges();
    const newAddress = {
      nickName: 'changednickName',
      street: 'changedstreet',
      street2: 'changedstreet2',
      city: 'changedcity',
      zip: '12346',
      state: 'CA',
      country: 'US'
    } as { [key: string]: string };
    Object.keys(newAddress).forEach((field) => {
      let element = fixture.debugElement.nativeElement.querySelector(
        `#${field}`
      ) as HTMLInputElement;
      element.value = newAddress[field];
      element.dispatchEvent(new Event('change'));
      element.dispatchEvent(new Event('input'));
    });
    fixture.detectChanges();
    spyOn(addressService, 'emitEvent').and.callThrough();
    spyOn(addressService, 'setSelectedAddress').and.callThrough();
    spyOn(utilService, 'markControlsAsDirty').and.callThrough();
    let submitBtn: DebugElement;
    let buttons = fixture.debugElement.queryAll(By.css('button'));
    buttons.forEach((button: DebugElement) => {
      if (button.nativeElement.textContent.trim() === 'Add') {
        submitBtn = button;
        click(button);
        expect(addressService.emitEvent).toHaveBeenCalledWith(
          'address-selected',
          newAddress
        );
        expect(addressService.setSelectedAddress).toHaveBeenCalledWith(
          newAddress
        );
      }
    });
    let zipElement = fixture.debugElement.nativeElement.querySelector(
      `#zip`
    ) as HTMLInputElement;
    zipElement.value = '';
    zipElement.dispatchEvent(new Event('change'));
    zipElement.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    click(submitBtn);
    expect(utilService.markControlsAsDirty).toHaveBeenCalledWith(
      comp.addressForm
    );
  });

  it('useAddress method should emit valid address value when stree2 is empty', () => {
    const address = {
      nickName: 'nickName',
      street: 'street',
      street2: 'street2',
      city: 'city',
      zip: '12345',
      state: 'CA',
      country: 'US'
    };
    addressService.setAddresses([address]);
    addressService.setSelectedAddress(address);
    addressService.setAddressFormMode('edit');
    comp.ngOnInit();
    fixture.detectChanges();
    const newAddress = {
      nickName: 'changednickName',
      street: 'changedstreet',
      street2: '',
      city: 'changedcity',
      zip: '12346',
      state: 'CA',
      country: 'US'
    } as { [key: string]: string };

    const emittedAddres = {
      nickName: 'changednickName',
      street: 'changedstreet',
      street2: null,
      city: 'changedcity',
      zip: '12346',
      state: 'CA',
      country: 'US'
    } as { [key: string]: string };

    Object.keys(newAddress).forEach((field) => {
      let element = fixture.debugElement.nativeElement.querySelector(
        `#${field}`
      ) as HTMLInputElement;
      element.value = newAddress[field];
      element.dispatchEvent(new Event('change'));
      element.dispatchEvent(new Event('input'));
    });
    fixture.detectChanges();
    spyOn(addressService, 'emitEvent').and.callThrough();
    spyOn(addressService, 'setSelectedAddress').and.callThrough();
    spyOn(utilService, 'markControlsAsDirty').and.callThrough();
    let submitBtn: DebugElement;
    let buttons = fixture.debugElement.queryAll(By.css('button'));
    buttons.forEach((button: DebugElement) => {
      if (button.nativeElement.textContent.trim() === 'Add') {
        submitBtn = button;
        click(button);
        expect(addressService.emitEvent).toHaveBeenCalledWith(
          'address-selected',
          emittedAddres
        );
        expect(addressService.setSelectedAddress).toHaveBeenCalledWith(
          emittedAddres
        );
      }
    });
    let zipElement = fixture.debugElement.nativeElement.querySelector(
      `#zip`
    ) as HTMLInputElement;
    zipElement.value = '';
    zipElement.dispatchEvent(new Event('change'));
    zipElement.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    click(submitBtn);
    expect(utilService.markControlsAsDirty).toHaveBeenCalledWith(
      comp.addressForm
    );
  });

  it('close method should emit addressform, address-listing close event on specific conditions', () => {
    addressService.setAddressFormMode('create');
    fixture.detectChanges();
    spyOn(addressService, 'emitEvent').and.callThrough();
    let buttons = fixture.debugElement.queryAll(By.css('button'));
    buttons.forEach((button: DebugElement) => {
      if (button.nativeElement.textContent.trim() === 'Back') {
        click(button);
        fixture.detectChanges();
        expect(addressService.emitEvent).toHaveBeenCalledWith(
          'close-address-form'
        );
      }
    });
    addressService.setAddressFormMode('edit');
    comp.ngOnInit();
    fixture.detectChanges();
    buttons = fixture.debugElement.queryAll(By.css('button'));
    buttons.forEach((button: DebugElement) => {
      if (button.nativeElement.textContent.trim() === 'Back') {
        click(button);
        fixture.detectChanges();
        expect(addressService.emitEvent).toHaveBeenCalledWith(
          'close-address-form'
        );
      }
    });
  });

  it('showAddressListing method should emit event which shows address listing page', () => {
    const address = {
      nickName: 'nickName',
      street: 'street',
      street2: 'street2',
      city: 'city',
      zip: '12345',
      state: 'CA',
      country: 'US'
    };
    addressService.setAddresses([address]);
    fixture.detectChanges();
    spyOn(addressService, 'emitEvent').and.callThrough();
    let anchorTags = fixture.debugElement.queryAll(By.css('a'));
    anchorTags.forEach((element: DebugElement) => {
      if (
        element.nativeElement.textContent.trim() ===
        'Choose An Existing Address'
      ) {
        click(element);
        fixture.detectChanges();
        expect(addressService.emitEvent).toHaveBeenCalledWith(
          'show-address-listing'
        );
      }
    });
  });

  it('should restrict length of billing Address nickname to 50 characters', () => {
    translate.use('en_US');
    fixture.detectChanges();
    let nickNameDebugElement = fixture.debugElement.query(By.css('#nickName'));
    enterInput(nickNameDebugElement, 'testNicknametestNickname');
    fixture.detectChanges();
    expect(comp.addressForm.get('nickName').value).toEqual(
      'testNicknametestNickname'
    );
    nickNameDebugElement = fixture.debugElement.query(By.css('#nickName'));
    enterInput(
      nickNameDebugElement,
      'testNicknametestNicknametestNicknametestNicknametestNicknametestNickname'
    );
    translate.use('en_US');
    fixture.detectChanges();
    let errorDebugElement = fixture.debugElement.query(
      By.css('div.form-field-error')
    );
    expect(errorDebugElement.nativeElement.innerText.trim()).toEqual(
      'ERRORS.PLEASE_ENTER_A_VALID_NAME'
    );
    expect(comp.addressForm.get('nickName').errors).not.toBeNull();
    nickNameDebugElement = fixture.debugElement.query(By.css('#nickName'));
    enterInput(
      nickNameDebugElement,
      'testNicknametestNicknametestNicknametestNicknamete'
    );
    fixture.detectChanges();
    errorDebugElement = fixture.debugElement.query(
      By.css('div.form-field-error')
    );
    expect(errorDebugElement).toBeNull();
    expect(comp.addressForm.get('nickName').errors).toBeNull();
  });

  it('should restrict length of billing Address street2 to 50 characters', () => {
    fixture.detectChanges();
    let street2DebugElement = fixture.debugElement.query(By.css('#street2'));
    enterInput(street2DebugElement, 'teststreet2');
    fixture.detectChanges();
    expect(comp.addressForm.get('street2').value).toEqual('teststreet2');
    street2DebugElement = fixture.debugElement.query(By.css('#street2'));
    enterInput(
      street2DebugElement,
      'teststreet2teststreet2teststreet2teststreet2teststreet2teststreet2teststreet2'
    );
    fixture.detectChanges();
    let errorDebugElement = fixture.debugElement.query(
      By.css('div.form-field-error')
    );
    expect(errorDebugElement.nativeElement.innerText.trim()).toEqual(
      'ERRORS.PLEASE_ENTER_VALID_ADDRESS'
    );
    expect(comp.addressForm.get('street2').errors).not.toBeNull();
    street2DebugElement = fixture.debugElement.query(By.css('#street2'));
    enterInput(street2DebugElement, 'teststreet2teststreet2teststrt');
    fixture.detectChanges();
    errorDebugElement = fixture.debugElement.query(
      By.css('div.form-field-error')
    );
    expect(errorDebugElement).toBeNull();
    expect(comp.addressForm.get('street2').errors).toBeNull();
  });

  it('should restrict length of billing Address zip to 10 characters', () => {
    fixture.detectChanges();
    let zipDebugElement = fixture.debugElement.query(By.css('#zip'));
    enterInput(zipDebugElement, '12345');
    fixture.detectChanges();
    expect(comp.addressForm.get('zip').value).toEqual('12345');
    zipDebugElement = fixture.debugElement.query(By.css('#zip'));
    enterInput(zipDebugElement, '12345123451');
    fixture.detectChanges();
    let errorDebugElement = fixture.debugElement.query(
      By.css('div.form-field-error')
    );
    expect(errorDebugElement.nativeElement.innerText.trim()).toEqual(
      'ERRORS.PLEASE_ENTER_A_VALID_ZIP_CODE'
    );
    expect(comp.addressForm.get('zip').errors).not.toBeNull();
    zipDebugElement = fixture.debugElement.query(By.css('#zip'));
    enterInput(zipDebugElement, '12345-1234');
    fixture.detectChanges();
    errorDebugElement = fixture.debugElement.query(
      By.css('div.form-field-error')
    );
    expect(errorDebugElement).toBeNull();
    expect(comp.addressForm.get('zip').errors).toBeNull();
  });

  it('should validate zip code to be numbers', () => {
    fixture.detectChanges();
    let zipDebugElement = fixture.debugElement.query(By.css('#zip'));
    enterInput(zipDebugElement, 'testzip');
    fixture.detectChanges();
    expect(comp.addressForm.get('zip').value).toEqual('testzip');
    zipDebugElement = fixture.debugElement.query(By.css('#zip'));
    enterInput(zipDebugElement, '12345');
    fixture.detectChanges();
    let errorDebugElement = fixture.debugElement.query(
      By.css('div.form-field-error')
    );
    expect(errorDebugElement).toBeNull();
    expect(comp.addressForm.get('zip').errors).toBeNull();
  });

  it('should restrict length of billing Address city to 40 characters', () => {
    fixture.detectChanges();
    let cityDebugElement = fixture.debugElement.query(By.css('#city'));
    enterInput(cityDebugElement, 'London');
    fixture.detectChanges();
    expect(comp.addressForm.get('city').value).toEqual('London');
    cityDebugElement = fixture.debugElement.query(By.css('#city'));
    enterInput(cityDebugElement, 'LondonLondonLondonLon');
    fixture.detectChanges();
    let errorDebugElement = fixture.debugElement.query(
      By.css('div.form-field-error')
    );
    expect(errorDebugElement.nativeElement.innerText.trim()).toEqual(
      'ERRORS.PLEASE_ENTER_A_VALID_CITY_NAME'
    );
    expect(comp.addressForm.get('city').errors).not.toBeNull();
    cityDebugElement = fixture.debugElement.query(By.css('#city'));
    enterInput(cityDebugElement, 'LondonLondonLondonLo');
    fixture.detectChanges();
    errorDebugElement = fixture.debugElement.query(
      By.css('div.form-field-error')
    );
    expect(errorDebugElement).toBeNull();
    expect(comp.addressForm.get('city').errors).toBeNull();
  });
});

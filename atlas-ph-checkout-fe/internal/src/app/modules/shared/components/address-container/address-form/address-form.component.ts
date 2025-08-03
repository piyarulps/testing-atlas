import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { SetupConfigProvider } from './../../../../../services/setup-config.provider';

import { COUNTRIES } from '../../../../../constants/countries';
import { STATES } from '../../../../../constants/states';
import { AddressService } from '../../../../../services/address.service';
import { ConfigService } from '../../../../../services/config.service';
import { UtilService } from '../../../../../services/util.service';

@Component({
  selector: 'app-address-form',
  templateUrl: 'address-form.component.html',
  styleUrls: ['address-form.component.scss']
})
export class AddressFormComponent implements OnInit {
  isMobileLayout: boolean;
  addressForm: FormGroup;
  addresses: any[];
  mode: string;
  countries = COUNTRIES;
  states: any[] = STATES;

  constructor(
    private fb: FormBuilder,
    private addressService: AddressService,
    private utilService: UtilService,
    private configService: ConfigService,
    public translate: TranslateService,
    public setupConfigProvider: SetupConfigProvider
  ) {
    this.translate.use(
      this.utilService.validateLanguage(this.setupConfigProvider.locale)
    );
  }

  ngOnInit() {
    this.isMobileLayout = this.configService.getLayout() === 'mobile';
    this.buildAddressForm();
    this.addresses = this.addressService.getAddresses();
    this.mode = this.addressService.getAddressFormMode();
    if (this.mode === 'edit') {
      this.setFormValue();
    }
  }

  private buildAddressForm() {
    this.addressForm = this.fb.group({
      nickName: ['', [Validators.maxLength(50)]],
      street: [
        '',
        [Validators.required, Validators.pattern(/^[a-zA-Z0-9#\\.\, -]{0,30}$/)]
      ],
      street2: ['', [Validators.pattern(/^[a-zA-Z0-9#\\.\, -]{0,30}$/)]],
      zip: [
        '',
        [Validators.required, Validators.pattern(/^[0-9]{5}(?:(-)?[0-9]{4})?$/)]
      ],
      city: [
        '',
        [Validators.required, Validators.pattern(/^[a-zA-Z\\. -]{0,20}$/)]
      ],
      state: ['', [Validators.required, Validators.pattern(/^[a-zA-Z]{2,2}$/)]],
      country: ['', [Validators.required, Validators.pattern(/^US$/)]]
    });
  }

  private setFormValue() {
    const address = this.addressService.getSelectedAddress();
    if (!address) {
      return;
    }
    Object.keys(address).forEach((key) => {
      if (this.addressForm.controls[key]) {
        this.addressForm.controls[key].setValue(address[key]);
      }
    });
    this.utilService.markControlsAsDirty(this.addressForm);
  }

  private trimAddressValues() {
    let value = this.addressForm.value;
    Object.keys(value).forEach((prop) => {
      value[prop] = (value[prop] || '').trim();
    });
    this.addressForm.setValue(value);
    this.addressForm.markAsDirty();
  }

  useAddress() {
    this.trimAddressValues();
    if (this.addressForm.invalid) {
      this.utilService.markControlsAsDirty(this.addressForm);
      return;
    }
    let address = this.addressForm.value;
    Object.keys(address).forEach((prop) => {
      if (address[prop]) {
        address[prop] = address[prop].trim();
      }
    });
    if (address['street2'] === '') {
      address['street2'] = null;
    }
    this.addressService.setSelectedAddress(address);
    if (this.mode === 'edit') {
      this.addressService.updateAddressListWithEditedSelectedAddress();
    } else {
      this.addressService.updateAddressListWithNewlyAddedAddress();
    }
    this.addressService.emitEvent('address-selected', address);
  }

  close() {
    this.addressService.emitEvent('close-address-form');
  }

  showAddressListing() {
    this.addressService.emitEvent('show-address-listing');
  }
}

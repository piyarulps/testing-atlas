import { Component, OnInit } from '@angular/core';

import { AddressService } from '../../../../../services/address.service';
import { ConfigService } from '../../../../../services/config.service';

@Component({
  selector: 'app-address-listing',
  templateUrl: 'address-listing.component.html',
  styleUrls: ['address-listing.component.scss']
})
export class AddressListingComponent implements OnInit {
  isMobileLayout: boolean;
  addressContainerMode: string;
  selectedAddress: any;
  addresses: any[];
  filteredAddresses: any[] = [];
  selectionIsDone: boolean;
  errorEnabled: boolean;
  startIndexOfPage = 0;
  pageSize = 5;
  showManageAddressSection: boolean;

  constructor(
    public addressService: AddressService,
    private configService: ConfigService
  ) {}

  ngOnInit() {
    this.isMobileLayout = this.configService.getLayout() === 'mobile';
    this.addressContainerMode = this.addressService.getAddressContainerMode();
    this.selectedAddress = this.addressService.getSelectedAddress();
    this.addresses = this.addressService.getAddresses();
    this.populateVisibleAddresses();
    this.selectAddress(this.selectedAddress);
  }

  close() {
    this.addressService.emitEvent('close-address-listing');
  }

  useAddress() {
    this.errorEnabled = false;
    if (!this.selectionIsDone) {
      this.errorEnabled = true;
      return;
    }
    this.addressService.setSelectedAddress(this.selectedAddress);
    this.addressService.emitEvent('address-selected', this.selectedAddress);
  }

  addNewAddress() {
    this.addressService.emitEvent('show-address-form');
    this.addressService.setAddressContainerMode(null);
    this.addressService.setAddressFormMode('create');
  }

  getAddressString(address: any): string {
    return this.addressService.getAddressString(address);
  }

  selectAddress(address: any) {
    this.selectionIsDone = true;
    this.errorEnabled = false;
    this.selectedAddress = address;
  }

  editAddress(address: any, index: number) {
    this.addressService.setSelectedAddress(address);
    this.addressService.setSelectedAddressIndex(index);
    this.addressService.emitEvent('show-address-form');
    this.addressService.setAddressFormMode('edit');
    this.addressService.setAddressContainerMode('edit');
  }

  nextPage() {
    this.startIndexOfPage += this.pageSize;
    this.populateVisibleAddresses();
  }

  prevPage() {
    this.startIndexOfPage -= this.pageSize;
    this.populateVisibleAddresses();
  }

  canShowNextPageLink() {
    return this.startIndexOfPage + this.pageSize < this.addresses.length;
  }

  canShowPrevPageLink() {
    return this.startIndexOfPage;
  }

  private populateVisibleAddresses() {
    this.filteredAddresses = this.addresses.slice(
      this.startIndexOfPage,
      this.pageSize + this.startIndexOfPage
    );
  }
}

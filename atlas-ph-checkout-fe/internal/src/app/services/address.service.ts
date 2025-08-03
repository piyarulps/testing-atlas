import { Injectable } from '@angular/core';

@Injectable()
export class AddressService {
  private addresses: any[];
  private selectedAddress: any;
  private addressContainerParent: string;
  private addressFormMode: string;
  private addressContainerMode: string;
  private addressFormCloseCallback: (navigation: string) => void;
  private addressListingCloseCallback: (navigation: string) => void;
  private eventListenerCallback: (event: string, data?: any) => void;
  private navigations: string[] = [];
  private selectedAddressIndex: number;

  constructor() {}

  setAddressContainerParent(addressContainerParent: string) {
    this.addressContainerParent = addressContainerParent;
  }

  getAddressContainerParent() {
    return this.addressContainerParent;
  }

  setAddresses(addresses: any[]) {
    this.addresses = addresses || [];
  }

  getAddresses(): any[] {
    return this.addresses;
  }

  setSelectedAddress(selectedAddress: any) {
    this.selectedAddress = selectedAddress;
  }

  getSelectedAddress() {
    return this.selectedAddress;
  }

  setAddressFormMode(mode: string) {
    this.addressFormMode = mode;
  }

  getAddressFormMode() {
    return this.addressFormMode;
  }

  setAddressContainerMode(mode: string) {
    this.addressContainerMode = mode;
  }

  getAddressContainerMode() {
    return this.addressContainerMode;
  }

  listenForEvents(callback: (event: string) => void) {
    this.eventListenerCallback = callback;
  }

  listenForAddressFormClose(callback: (navigation: string) => void) {
    this.addressFormCloseCallback = callback;
  }

  listenForAddressListingClose(callback: (navigation: string) => void) {
    this.addressListingCloseCallback = callback;
  }

  emitEvent(event: string, data?: any) {
    if (this.eventListenerCallback) {
      this.eventListenerCallback(event, data);
    }
  }

  closeCurrentNavigation() {
    const navigation = this.getActiveNavigation();
    if (navigation === 'address-form') {
      this.removePreviousNavigation();
      this.closeAddressForm(this.getActiveNavigation());
    } else if (navigation === 'address-listing') {
      this.removePreviousNavigation();
      this.closeAddressListing(this.getActiveNavigation());
    }
  }

  addNavigation(navigation: string) {
    if (this.navigations[this.navigations.length - 1] !== navigation) {
      this.navigations.push(navigation);
    }
  }

  replaceLastNavigation(navigation: string) {
    this.navigations[this.navigations.length - 1] = navigation;
  }

  resetNavigation() {
    this.navigations = [];
  }

  getAddressString(address: any): string {
    if (!address) {
      return '';
    }
    return [
      address.street,
      address.street2,
      address.city,
      address.state,
      address.country,
      address.zip
    ]
      .filter((v) => v)
      .join(', ');
  }

  private getActiveNavigation() {
    return this.navigations[this.navigations.length - 1];
  }

  private removePreviousNavigation() {
    this.navigations.splice(this.navigations.length - 1, 1);
  }

  private closeAddressForm(activeNavigation: string) {
    if (this.addressFormCloseCallback) {
      this.addressFormCloseCallback(activeNavigation);
    }
  }

  private closeAddressListing(activeNavigation: string) {
    if (this.addressListingCloseCallback) {
      this.addressListingCloseCallback(activeNavigation);
    }
  }

  updateAddressListWithEditedSelectedAddress() {
    this.addresses[this.selectedAddressIndex] = this.selectedAddress;
  }

  updateAddressListWithNewlyAddedAddress() {
    this.addresses.push(this.selectedAddress);
  }

  setSelectedAddressIndex(index: number) {
    this.selectedAddressIndex = index;
  }
}

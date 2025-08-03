import { AddressService } from './address.service';

describe('AddressSerice', () => {
  let service: AddressService;

  beforeEach(() => {
    service = new AddressService();
  });

  it('getAddressString should create string interpretation of address', () => {
    const addressOne = {
      street: 'street',
      street2: 'street2',
      city: 'city',
      state: 'state',
      country: 'country',
      zip: 'zip'
    };
    const addressTwo = {
      street: 'street',
      city: 'city',
      state: 'state',
      country: 'country',
      zip: 'zip'
    };
    expect(service.getAddressString(addressOne)).toEqual(
      'street, street2, city, state, country, zip'
    );
    expect(service.getAddressString(addressTwo)).toEqual(
      'street, city, state, country, zip'
    );
  });
});

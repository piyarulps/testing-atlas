import { BillingAddress } from 'internal/src/app/shared/providers/communication.provider';
import { BillingAddressProvider } from 'internal/src/app/direct-debit/billing-address.provider';

describe('[UNIT TEST] BillingAddressProvider - Direct debit.', () => {
  let billingAddressProvider: BillingAddressProvider;

  beforeEach(() => {
    billingAddressProvider = new BillingAddressProvider();
  });

  it('should return empty default billing address as default', () => {
    const EMPTY_BILLING_ADDRESS: BillingAddress = {
      city: '',
      country: '',
      zip: '',
      street: '',
      street2: undefined,
      state: undefined,
    };

    const billingAddress: BillingAddress = billingAddressProvider.getBillingAddress();
    expect(billingAddress).toEqual(EMPTY_BILLING_ADDRESS);
  });

  it('should return same billing address like the one been set', () => {
    const EXPECTED_BILLING_ADDRESS: BillingAddress = {
      city: 'Tokyo',
      country: 'Japan',
      zip: '123',
      street: '321',
      street2: '123',
      state: 'Tokyo',
    };

    billingAddressProvider.setBillingAddress(EXPECTED_BILLING_ADDRESS);
    const billingAddress: BillingAddress = billingAddressProvider.getBillingAddress();
    expect(billingAddress).toEqual(EXPECTED_BILLING_ADDRESS);
  });
});

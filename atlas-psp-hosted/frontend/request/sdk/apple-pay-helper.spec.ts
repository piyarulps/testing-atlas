import { AmountFormatter } from 'hosted-utils';
import { ApplePayHelper } from 'sdk/apple-pay-helper';
import { context } from 'sdk/context';

describe('createApplePayPaymentRequest', () => {
  const DEFAULT_DECIMAL_PLACE = 2;
  const MINOR_UNITS_AMOUNT = 12332;
  const FORMATTED_AMOUNT = '123.32';

  let expectedPaymentRequest: ApplePayJS.ApplePayPaymentRequest;
  let amountFormatterGetDecimalPlacesSpy: jasmine.Spy;
  let amountFormatterFormatAmountSpy: jasmine.Spy;

  const { createApplePayPaymentRequest } = ApplePayHelper;

  beforeEach(() => {
    amountFormatterGetDecimalPlacesSpy = spyOn(AmountFormatter, 'getDecimalPlaces').and.returnValue(
      DEFAULT_DECIMAL_PLACE,
    );
    amountFormatterFormatAmountSpy = spyOn(AmountFormatter, 'formatAmount').and.returnValue(FORMATTED_AMOUNT);
    context.options = {
      label: 'My estore.com',
      amount: MINOR_UNITS_AMOUNT,
      country: 'CA',
      currency: 'CAD',
    };

    expectedPaymentRequest = {
      countryCode: context.options.country,
      currencyCode: context.options.currency,
      total: {
        label: context.options.label,
        amount: FORMATTED_AMOUNT,
      },
      shippingMethods: [],
      requiredBillingContactFields: [],
      requiredShippingContactFields: [],
      supportedNetworks: ['masterCard', 'visa'],
      merchantCapabilities: ['supports3DS'],
      lineItems: [],
    };
  });

  it('should return correct ApplePayRequest object with default parameters', () => {
    expect(createApplePayPaymentRequest(undefined)).toEqual(expectedPaymentRequest);
  });

  it('should return correct ApplePayRequest object when shipping and billing address are requested', () => {
    context.options.requestShippingAddress = true;
    context.options.requestBillingAddress = true;

    expectedPaymentRequest.requiredBillingContactFields = ['email', 'name', 'phone', 'postalAddress'];
    expectedPaymentRequest.requiredShippingContactFields = ['email', 'name', 'phone', 'postalAddress'];

    expect(createApplePayPaymentRequest(undefined)).toEqual(expectedPaymentRequest);
  });

  it('should return correct supported networks in the request if currency is USD', () => {
    context.options.country = 'US';

    expect(createApplePayPaymentRequest(undefined).supportedNetworks).toEqual(['amex', 'masterCard', 'visa']);
  });

  it('should call amount formatter with correct amount and decimal place', () => {
    expect(createApplePayPaymentRequest(undefined)).toEqual(expectedPaymentRequest);
    expect(amountFormatterGetDecimalPlacesSpy).toHaveBeenCalledWith(context.options.currency);
    expect(amountFormatterFormatAmountSpy).toHaveBeenCalledWith(MINOR_UNITS_AMOUNT, DEFAULT_DECIMAL_PLACE);
  });

  it('should format amount to 2 decimal places when decimal place is 3', () => {
    const EXPECTED_AMOUNT = '12.33';
    expectedPaymentRequest.total.amount = EXPECTED_AMOUNT;
    amountFormatterGetDecimalPlacesSpy.and.returnValue(3);
    amountFormatterFormatAmountSpy.and.returnValue('12.332');

    expect(createApplePayPaymentRequest(undefined)).toEqual(expectedPaymentRequest);
    expect(amountFormatterGetDecimalPlacesSpy).toHaveBeenCalledWith(context.options.currency);
    expect(amountFormatterFormatAmountSpy).toHaveBeenCalledWith(MINOR_UNITS_AMOUNT, 3);
  });

  it('should return in correct format supported networks when provided', () => {
    const applePayPaymentRequest = createApplePayPaymentRequest(['VISA', 'mastercard', 'AmEx', 'Discover']);
    expect(applePayPaymentRequest.supportedNetworks).toEqual(['visa', 'masterCard', 'amex', 'discover']);
  });
});

describe('createApplePaySession', () => {
  const expectedSessionVersion = 1;

  it(`should create ApplePaySession version ${expectedSessionVersion}`, (done: DoneFn) => {
    const paymentRequest: ApplePayJS.ApplePayPaymentRequest = {} as ApplePayJS.ApplePayPaymentRequest;
    (window as any).ApplePaySession = class {
      constructor(version: number, request: ApplePayJS.ApplePayPaymentRequest) {
        expect(version).toEqual(expectedSessionVersion);
        expect(request).toEqual(paymentRequest);
        done();
      }
    };
    ApplePayHelper.createApplePaySession(paymentRequest);
  });
});

import { AmountFormatter } from 'hosted-utils';
import { context } from 'sdk/context';

export class ApplePayHelper {
  public static createApplePayPaymentRequest(supportedNetworks: string[]): ApplePayJS.ApplePayPaymentRequest {
    const paymentRequest: ApplePayJS.ApplePayPaymentRequest = {
      countryCode: context.options.country,
      currencyCode: context.options.currency,
      total: {
        label: context.options.label,
        amount: ApplePayHelper.constructAmount(context.options.amount, context.options.currency),
      } as ApplePayJS.ApplePayLineItem,
      shippingMethods: [],
      lineItems: [],
      requiredShippingContactFields: [],
      requiredBillingContactFields: [],
      supportedNetworks: ApplePayHelper.resolveSupportedNetworks(context.options.country, supportedNetworks),
      merchantCapabilities: ['supports3DS'],
    };

    if (context.options.requestBillingAddress) {
      paymentRequest.requiredBillingContactFields = ['email', 'name', 'phone', 'postalAddress'];
    }

    if (context.options.requestShippingAddress) {
      paymentRequest.requiredShippingContactFields = ['email', 'name', 'phone', 'postalAddress'];
    }

    return paymentRequest;
  }

  public static createApplePaySession(applePayRequest: ApplePayJS.ApplePayPaymentRequest): ApplePaySession {
    return new ApplePaySession(1, applePayRequest);
  }

  private static resolveSupportedNetworks(countryCode: string, supportedNetworks: string[]): string[] {
    return supportedNetworks
      ? ApplePayHelper.resolveButtonOptionsSupportedNetworks(supportedNetworks)
      : ApplePayHelper.resolveDefaultSupportedNetworks(countryCode);
  }

  private static constructAmount(amount: number, currency: string): string {
    const decimalPlace = AmountFormatter.getDecimalPlaces(currency);
    let formattedAmount = AmountFormatter.formatAmount(amount, decimalPlace);
    if (decimalPlace === 3) {
      formattedAmount = ApplePayHelper.roundAmountToTwoDecimalPlaces(formattedAmount);
    }
    return formattedAmount;
  }

  private static roundAmountToTwoDecimalPlaces(amount: string): string {
    const newAmount = parseFloat(amount);
    return newAmount.toFixed(2);
  }

  private static resolveDefaultSupportedNetworks(countryCode: string): string[] {
    return countryCode === 'US' ? ['amex', 'masterCard', 'visa'] : ['masterCard', 'visa'];
  }

  private static resolveButtonOptionsSupportedNetworks(supportedNetworks: string[]): string[] {
    return supportedNetworks.map((network) =>
      (network.toLowerCase() === 'mastercard' ? 'masterCard' : network.toLowerCase()));
  }
}

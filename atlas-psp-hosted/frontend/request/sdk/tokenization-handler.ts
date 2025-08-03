import { appleSession } from 'sdk/apple-session';
import { handleMerchantError } from 'sdk/merchant-error-handler';
import { log } from 'common/logger';
import {
  APPLEPAY,
  Card,
  ContactAddress,
  OnTokenizationFunctionCallback,
  TokenizationEvent,
  TokenizationResult,
} from 'sdk/public-api';
import {
  BasicValidation, HostedError, HostedErrorEntity, LogMessage,
} from 'hosted-utils';
import { ErrorResponse, Http } from 'sdk/http';

const APPLE_PAY_TOKENIZE_URI = 'request/api/v1/apple/tokenize';
const INVALID_APPLE_PAY_TOKEN_ERROR = '9083';

class TokenizationHandler {
  private onTokenizationCallback: OnTokenizationFunctionCallback;

  setOnTokenizationCallback(onTokenizationCallback: OnTokenizationFunctionCallback): void {
    this.onTokenizationCallback = onTokenizationCallback;
  }

  isTokenizationCallbackSet(): boolean {
    return BasicValidation.isProvided(this.onTokenizationCallback);
  }

  tokenize(applePayPayment: ApplePayJS.ApplePayPayment): void {
    log(LogMessage.createTokenizeFunctionCallMessage());
    const request = {
      applePayPaymentToken: {
        ...applePayPayment.token.paymentData,
        ...applePayPayment.token,
      },
    };
    Http.post(APPLE_PAY_TOKENIZE_URI, request)
      .then((result) => {
        log(LogMessage.createReceivedTokenMessage());
        this.onTokenizationCallback(this.constructTokenizationEvent(applePayPayment, result.paymentToken), null);
      })
      .catch((errorResponse) => {
        handleMerchantError(errorResponse);
        appleSession.completePayment(ApplePaySession.STATUS_FAILURE);
        this.onTokenizationCallback(null, this.handleError(errorResponse));
      });
  }

  tokenizationFailed(error: HostedErrorEntity): void {
    this.onTokenizationCallback && this.onTokenizationCallback(null, error);
  }

  private constructTokenizationEvent(
    applePayPayment: ApplePayJS.ApplePayPayment,
    paymentToken: string,
  ): TokenizationEvent {
    const tokenizationResult: TokenizationResult = {} as any;
    tokenizationResult.card = this.constructCardDetails(applePayPayment.token.paymentMethod);
    if (applePayPayment.shippingContact) {
      tokenizationResult.shippingContact = this.constructCustomerContactAddress(applePayPayment.shippingContact);
    }
    if (applePayPayment.billingContact) {
      tokenizationResult.billingContact = this.constructCustomerContactAddress(applePayPayment.billingContact);
    }
    tokenizationResult.token = paymentToken;
    tokenizationResult.paymentMethod = APPLEPAY;
    return {
      showSuccess: (): void => {
        appleSession.completePayment(ApplePaySession.STATUS_SUCCESS);
      },
      showFailure: (): void => {
        appleSession.completePayment(ApplePaySession.STATUS_FAILURE);
      },
      result: tokenizationResult,
    };
  }

  private constructCardDetails(applePayPaymentMethod: ApplePayJS.ApplePayPaymentMethod): Card {
    return {
      lastDigits: this.extractLastCardDigits(applePayPaymentMethod.displayName),
      network: applePayPaymentMethod.network,
      type: applePayPaymentMethod.type,
    };
  }

  private constructCustomerContactAddress(applePayContact: ApplePayJS.ApplePayPaymentContact): ContactAddress {
    return {
      addressLines: applePayContact.addressLines,
      countryCode: applePayContact.countryCode,
      email: applePayContact.emailAddress,
      locality: applePayContact.locality,
      name: `${applePayContact.givenName} ${applePayContact.familyName}`,
      phoneNumber: applePayContact.phoneNumber,
      postalCode: applePayContact.postalCode,
      administrativeArea: applePayContact.administrativeArea,
    };
  }

  private extractLastCardDigits(applePayCardDisplayName: string): string {
    return applePayCardDisplayName.substr(applePayCardDisplayName.length - 4);
  }

  private handleError(errorResponse: ErrorResponse): HostedErrorEntity {
    if (!errorResponse.statusCode) {
      return HostedError.createNoResponseFromServerError();
    }
    if (errorResponse.error.code === INVALID_APPLE_PAY_TOKEN_ERROR) {
      return HostedError.createUnparseablePaymentDataError();
    }
    return HostedError.createCustomerVaultError(errorResponse.error.code, errorResponse.error.message);
  }
}

const tokenizationHandler = new TokenizationHandler();

export { tokenizationHandler };

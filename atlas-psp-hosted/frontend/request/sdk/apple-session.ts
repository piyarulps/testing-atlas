import { ApplePayHelper } from 'sdk/apple-pay-helper';
import { log } from 'common/logger';
import { tokenizationHandler } from 'sdk/tokenization-handler';
import { ErrorResponse, Http } from 'sdk/http';
import { HostedError, HostedErrorEntity, LogMessage } from 'hosted-utils';

type ValidationRequest = {
  displayName: string;
  domainName: string;
  validationUrl: string;
};

const VALIDATE_URI = 'request/api/v1/validate';
const MERCHANT_DOMAIN_NOT_REGISTERED_ERROR = '9072';

class AppleSession {
  private applePaySession: ApplePaySession;

  handleSessionLifecycle(supportedNetworks: string[]): void {
    this.applePaySession = ApplePayHelper.createApplePaySession(
      ApplePayHelper.createApplePayPaymentRequest(supportedNetworks),
    );
    this.applePaySession.onvalidatemerchant = (event: ApplePayJS.ApplePayValidateMerchantEvent): void => {
      this.validateMerchant(event);
    };
    this.applePaySession.onpaymentauthorized = (event: ApplePayJS.ApplePayPaymentAuthorizedEvent): void => {
      tokenizationHandler.tokenize(event.payment);
    };
    this.applePaySession.begin();
  }

  completePayment(status: number): void {
    this.applePaySession.completePayment(status);
  }

  private validateMerchant(event: ApplePayJS.ApplePayValidateMerchantEvent): void {
    event.stopPropagation();
    const validationRequest: ValidationRequest = {
      displayName: document.location.hostname,
      domainName: document.location.hostname,
      validationUrl: event.validationURL,
    };

    Http.post(VALIDATE_URI, validationRequest)
      .then((merchantSession: any) => {
        this.applePaySession.completeMerchantValidation(merchantSession);
        log(LogMessage.createCompletedValidationMessage());
      })
      .catch((error: any) => {
        const additionalDetails = error.error && error.statusCode
          ? null : `Actual error: ${error.name} - ${error.message}`;
        log(LogMessage.createFailedToCompleteValidationMessage(additionalDetails));
        this.handleError(error);
      });
  }

  private handleError(errorResponse: ErrorResponse): void {
    this.applePaySession.completeMerchantValidation({});
    let hostedError: HostedErrorEntity;
    if (errorResponse.error.code === MERCHANT_DOMAIN_NOT_REGISTERED_ERROR) {
      hostedError = new HostedErrorEntity(errorResponse.error.code, errorResponse.error.message);
    } else {
      hostedError = HostedError.createAppleMerchantValidationError();
    }
    tokenizationHandler.tokenizationFailed(hostedError);
  }
}

const appleSession = new AppleSession();

export { appleSession };

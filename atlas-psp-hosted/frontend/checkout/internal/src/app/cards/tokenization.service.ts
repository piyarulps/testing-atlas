import { ErrorHandlerService } from 'internal/src/app/cards/error-handler.service';
import { Injectable } from '@angular/core';
import { InternalLoggerService } from 'internal/src/app/shared/services/internal-logger.service';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { ThreeDSecureService } from 'internal/src/app/shared/services/threedsecure.service';
import {
  AjaxRequest,
  BasicValidation,
  CustomerVaultError,
  ErrorResponse,
  LogMessage,
  RequestData,
  SavedCardTokenizeRequest,
  ThreeDSecure,
  ThreeDSecureV2,
  ThreeDSv2Options,
  TokenizeRequest,
  TokenizeResponse,
} from 'hosted-utils';
import { AuthenticationService, Details } from 'internal/src/app/cards/authentication.service';
import { BillingAddress, ShippingAddress } from 'internal/src/app/shared/providers/communication.provider';
import {
  CommunicationError,
  CommunicationErrorCallback,
  ErrorType,
} from 'internal/src/app/shared/helpers/error-mapping.helper';

const TOKENIZE_URI = 'checkout/api/v1/tokenize';
const SAVED_CARD_TOKENIZE_URI = 'checkout/api/v1/card/tokenize';

@Injectable()
export class TokenizationService {
  constructor(
    private authenticationService: AuthenticationService,
    private errorHandlerService: ErrorHandlerService,
    private setupConfigProvider: SetupConfigProvider,
    private logger: InternalLoggerService,
    private threeDSecureService: ThreeDSecureService,
  ) {}

  public tokenize = (
    card: string,
    date: string,
    cvv: string,
    holderName: string,
    billingAddress: BillingAddress,
    shippingAddress: ShippingAddress,
    errorCallback: CommunicationErrorCallback,
    successCallback: (token: string) => void,
  ): void => {
    this.logTokenizeMessage();
    const request: TokenizeRequest = this.prepareRequestBody(card, date, cvv, holderName, billingAddress);
    if (this.setupConfigProvider.threeDS.useThreeDSecureVersion2) {
      if (shippingAddress) {
        request.shippingAddress = shippingAddress;
      }
      const cardBin: string = card.slice(0, 6);
      this.proceedWithThreeDsV2(request, cardBin, errorCallback, successCallback);
    } else {
      const requestData: RequestData = this.prepareRequestData(request);
      this.sendTokenizeRequest(
        requestData,
        errorCallback,
        successCallback,
        this.setupConfigProvider.environment + TOKENIZE_URI,
      );
    }
  };

  public tokenizeSavedCard = (
    paymentToken: string,
    cardBin: string,
    cvv: string,
    holderName: string,
    billingAddress: BillingAddress,
    shippingAddress: ShippingAddress,
    errorCallback: CommunicationErrorCallback,
    successCallback: (token: string) => void,
  ): void => {
    this.logTokenizeMessage();
    const request: SavedCardTokenizeRequest = this.prepareSavedCardRequestBody(
      paymentToken,
      cvv,
      holderName,
      billingAddress,
    );
    if (this.setupConfigProvider.threeDS.useThreeDSecureVersion2) {
      if (shippingAddress) {
        request.shippingAddress = shippingAddress;
      }
      this.proceedWithSavedCardThreeDsV2(request, cardBin, errorCallback, successCallback);
    } else {
      const requestData: RequestData = this.prepareRequestData(request);
      this.sendTokenizeRequest(
        requestData,
        errorCallback,
        successCallback,
        this.setupConfigProvider.environment + SAVED_CARD_TOKENIZE_URI,
      );
    }
  };

  private sendTokenizeRequest = (
    requestData: RequestData,
    errorCallback: CommunicationErrorCallback,
    successCallback: (token: string) => void,
    url: string,
  ): void => {
    AjaxRequest.send(
      url,
      requestData,
      (errorResponse: CustomerVaultError, data: string, status: number) => {
        const error: CommunicationError = this.errorHandlerService.handleBackendError(errorResponse, data, status);
        errorCallback(error);
      },
      (response: TokenizeResponse) => {
        if (response.threeDSecure) {
          const details: Details = this.constructDetails(requestData, response);
          this.authenticationService.redirectToBankUrl(details, errorCallback, successCallback);
        } else {
          successCallback(response.paymentToken);
        }
      },
    );
  };

  private logTokenizeMessage = (): void => {
    const msg: Function = this.setupConfigProvider.accounts.CC
      ? LogMessage.createTokenizeWith3dsFunctionCallMessage
      : LogMessage.createTokenizeFunctionCallMessage;
    this.logger.log(msg());
  };

  private prepareSavedCardRequestBody = (
    paymentToken: string,
    cvv: string,
    holderName: string,
    billingAddress: BillingAddress,
  ): SavedCardTokenizeRequest => {
    const request: SavedCardTokenizeRequest = {
      card: {
        cvv,
        paymentToken,
        ...(holderName && { holderName }),
      },
      singleUseProfileToken: this.setupConfigProvider.singleUseProfileToken,
    };
    if (this.isThreeDSecureNeeded()) {
      request.threeDSecure = this.prepareThreeDSecureData();
    }
    if (billingAddress) {
      request.billingAddress = billingAddress;
    }
    return request;
  };

  private prepareRequestData = (request: TokenizeRequest | SavedCardTokenizeRequest): RequestData =>
    ({
      apiKey: this.setupConfigProvider.apiKey,
      clientInfo: this.setupConfigProvider.getClientInfo(),
      body: request,
    });

  private prepareRequestBody = (
    card: string,
    date: string,
    cvv: string,
    holderName: string,
    billingAddress: BillingAddress,
  ): TokenizeRequest => {
    const request: TokenizeRequest = {
      card: {
        cardNum: card,
        cardExpiry: {
          month: date.substring(0, 2),
          year: `20${date.substring(5)}`,
        },
        cvv,
      },
    };
    if (holderName) {
      request.card.holderName = holderName;
    }
    if (billingAddress) {
      request.billingAddress = billingAddress;
    }
    if (this.isThreeDSecureNeeded()) {
      request.threeDSecure = this.prepareThreeDSecureData();
    }
    return request;
  };

  private isThreeDSecureNeeded = (): boolean =>
    !!(
      BasicValidation.isProvided(this.setupConfigProvider.amount)
      && BasicValidation.isProvided(this.setupConfigProvider.currency)
      && BasicValidation.isProvided(this.setupConfigProvider.accounts.CC)
    );

  private prepareThreeDSecureData = (): ThreeDSecure | ThreeDSecureV2 => {
    const threeDSecure: ThreeDSecure = {
      amount: this.setupConfigProvider.amount,
      currency: this.setupConfigProvider.currency,
      accountId: this.setupConfigProvider.accounts.CC,
      merchantUrl: this.setupConfigProvider.merchantUrl,
    };
    if (!this.setupConfigProvider.threeDS.useThreeDSecureVersion2) {
      return threeDSecure;
    }
    const threeDsV2Options: ThreeDSv2Options = this.setupConfigProvider.threeDS;
    return {
      ...threeDSecure,
      ...(threeDsV2Options.authenticationPurpose && {
        authenticationPurpose: threeDsV2Options.authenticationPurpose,
      }),
      ...(threeDsV2Options.maxAuthorizationsForInstalmentPayment && {
        maxAuthorizationsForInstalmentPayment: threeDsV2Options.maxAuthorizationsForInstalmentPayment,
      }),
      ...(threeDsV2Options.billingCycle && { billingCycle: threeDsV2Options.billingCycle }),
      ...(threeDsV2Options.electronicDelivery && {
        electronicDelivery: threeDsV2Options.electronicDelivery,
      }),
      ...(threeDsV2Options.profile && { profile: threeDsV2Options.profile }),
      ...(threeDsV2Options.messageCategory && {
        messageCategory: threeDsV2Options.messageCategory,
      }),
      ...(threeDsV2Options.requestorChallengePreference && {
        requestorChallengePreference: threeDsV2Options.requestorChallengePreference,
      }),
      ...(threeDsV2Options.transactionIntent && {
        transactionIntent: threeDsV2Options.transactionIntent,
      }),
      ...(threeDsV2Options.initialPurchaseTime && {
        initialPurchaseTime: threeDsV2Options.initialPurchaseTime,
      }),
      ...(threeDsV2Options.orderItemDetails && {
        orderItemDetails: threeDsV2Options.orderItemDetails,
      }),
      ...(threeDsV2Options.purchasedGiftCardDetails && {
        purchasedGiftCardDetails: threeDsV2Options.purchasedGiftCardDetails,
      }),
      ...(threeDsV2Options.userAccountDetails && {
        userAccountDetails: threeDsV2Options.userAccountDetails,
      }),
      ...(threeDsV2Options.force3DS1 && {
        force3DS1: threeDsV2Options.force3DS1,
      }),
    };
  };

  private constructDetails = (requestData: RequestData, response: TokenizeResponse): Details => {
    delete requestData.body.threeDSecure;
    return {
      apiKey: requestData.apiKey,
      acsUrl: response.threeDSecure.acsURL,
      accountId: this.setupConfigProvider.accounts.CC,
      environmentUrl: this.setupConfigProvider.environment,
      enrollmentId: response.threeDSecure.id,
      paReq: response.threeDSecure.paReq,
      basicRequest: requestData.body,
      clientInfo: requestData.clientInfo,
    };
  };

  private proceedWithThreeDsV2 = (
    request: TokenizeRequest,
    cardBin: string,
    errorCallback: CommunicationErrorCallback,
    successCallback: (token: string) => void,
  ): void => {
    this.proceedWithInternalThreeDsV2(
      request,
      cardBin,
      errorCallback,
      successCallback,
      this.threeDSecureService.handleThreeDsV2Lifecycle,
    );
  };

  private proceedWithSavedCardThreeDsV2 = (
    request: TokenizeRequest,
    cardBin: string,
    errorCallback: CommunicationErrorCallback,
    successCallback: (token: string) => void,
  ): void => {
    this.proceedWithInternalThreeDsV2(
      request,
      cardBin,
      errorCallback,
      successCallback,
      this.threeDSecureService.handleThreeDsV2SavedCardLifecycle,
    );
  };

  private proceedWithInternalThreeDsV2 = (
    request: TokenizeRequest,
    cardBin: string,
    errorCallback: CommunicationErrorCallback,
    successCallback: (token: string) => void,
    handleLifecycle: (tokenizeRequest: TokenizeRequest, cardBin: string) => Promise<string>,
  ): void => {
    handleLifecycle(request, cardBin)
      .then((paymentToken: string) => {
        successCallback(paymentToken);
      })
      .catch((errorResponse: ErrorResponse) => {
        if (errorResponse.hostedError) {
          errorCallback({ error: errorResponse.hostedError, type: ErrorType.Callback });
        } else {
          const error: CommunicationError = this.errorHandlerService.handleBackendError(
            errorResponse.customerVaultError,
            errorResponse.originalData,
            errorResponse.status,
          );
          errorCallback(error);
        }
      });
  };
}

import { BillingAddressProvider } from 'internal/src/app/direct-debit/billing-address.provider';
import { ErrorHandlerService } from 'internal/src/app/direct-debit/error-handler.service';
import { Injectable } from '@angular/core';
import { InternalLoggerService } from 'internal/src/app/shared/services/internal-logger.service';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import {
  AjaxRequest, BasicResponse, ClientInfo, CustomerVaultError, LogMessage,
} from 'hosted-utils';
import { CommunicationError, CommunicationErrorCallback } from 'internal/src/app/shared/helpers/error-mapping.helper';

type TokenizationRequestData = {
  apiKey: string;
  clientInfo: ClientInfo;
  body: EftTokenizationRequest | AchTokenizationRequest;
};

type EftTokenizationRequest = {
  accountNumber: string;
  transitNumber: string;
  institutionId: string;
  accountHolderName: string;
  billingAddress: BillingAddressDirectDebit;
};

type AchTokenizationRequest = {
  accountNumber: string;
  routingNumber: string;
  accountType: string;
  accountHolderName: string;
  billingAddress: BillingAddressDirectDebit;
};

type BillingAddressDirectDebit = {
  city: string;
  country: string;
  zip: string;
  street: string;
};

const TOKENIZE_DD_EFT_URI = 'checkout/api/v1/directdebit/eft/tokenize';
const TOKENIZE_DD_ACH_URI = 'checkout/api/v1/directdebit/ach/tokenize';

@Injectable()
export class TokenizationService {
  constructor(
    private errorHandlerService: ErrorHandlerService,
    private setupConfigProvider: SetupConfigProvider,
    private logger: InternalLoggerService,
    private billingAddressProvider: BillingAddressProvider,
  ) {}

  public tokenizeAch = (
    accountNumber: string,
    routingNumber: string,
    accountType: string,
    accountHolderName: string,
    errorCallback: CommunicationErrorCallback,
    successCallback: (token: string) => void,
  ): void => {
    const url: string = this.setupConfigProvider.environment + TOKENIZE_DD_ACH_URI;
    const achRequestData: AchTokenizationRequest = this.prepareAchRequest(
      accountNumber,
      routingNumber,
      accountType,
      accountHolderName,
    );
    this.tokenize(achRequestData, url, errorCallback, successCallback);
  };

  public tokenizeEft = (
    accountNumber: string,
    transitNumber: string,
    institutionId: string,
    accountHolderName: string,
    errorCallback: CommunicationErrorCallback,
    successCallback: (token: string) => void,
  ): void => {
    const url: string = this.setupConfigProvider.environment + TOKENIZE_DD_EFT_URI;
    const eftRequestData: EftTokenizationRequest = this.prepareEftRequest(
      accountNumber,
      transitNumber,
      institutionId,
      accountHolderName,
    );
    this.tokenize(eftRequestData, url, errorCallback, successCallback);
  };

  private tokenize = (
    tokenizeRequest: EftTokenizationRequest | AchTokenizationRequest,
    url: string,
    errorCallback: CommunicationErrorCallback,
    successCallback: (token: string) => void,
  ): void => {
    this.logger.log(LogMessage.createTokenizeFunctionCallMessage());
    const requestData: TokenizationRequestData = {
      apiKey: this.setupConfigProvider.apiKey,
      clientInfo: this.setupConfigProvider.getClientInfo(),
      body: tokenizeRequest,
    };
    AjaxRequest.send(
      url,
      requestData,
      (errorResponse: CustomerVaultError, data: string, status: number) => {
        const error: CommunicationError = this.errorHandlerService.handleBackendError(errorResponse, data, status);
        errorCallback(error);
      },
      (response: BasicResponse) => {
        successCallback(response.paymentToken);
      },
      this.isResponseValid,
    );
  };

  private prepareAchRequest = (
    accountNumber: string,
    routingNumber: string,
    accountType: string,
    accountHolderName: string,
  ): AchTokenizationRequest =>
    ({
      accountNumber,
      routingNumber,
      accountType,
      accountHolderName,
      billingAddress: this.billingAddressProvider.getBillingAddress(),
    });

  private prepareEftRequest = (
    accountNumber: string,
    transitNumber: string,
    institutionId: string,
    accountHolderName: string,
  ): EftTokenizationRequest =>
    ({
      accountNumber,
      transitNumber,
      institutionId,
      accountHolderName,
      billingAddress: this.billingAddressProvider.getBillingAddress(),
    });

  private isResponseValid = (response: any): boolean =>
    response.paymentToken;
}

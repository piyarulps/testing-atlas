import { CommunicationEvent } from 'common/communication-contract';
import { ErrorHandlerService } from 'internal/src/app/cards/error-handler.service';
import { Injectable } from '@angular/core';
import { InternalLoggerService } from 'internal/src/app/shared/services/internal-logger.service';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import {
  AjaxRequest,
  AuthenticationRequest,
  BasicResponse,
  ClientInfo,
  CustomerVaultError,
  FormDetails,
  getCommunication,
  LogMessage,
  RequestData,
  SavedCard,
  SavedCardTokenizeRequest,
  ThreeDSHtmlUtil,
  TokenizeRequest,
} from 'hosted-utils';
import {
  CommunicationError,
  CommunicationErrorCallback,
  ErrorType,
} from 'internal/src/app/shared/helpers/error-mapping.helper';
import { ModalState, ModalStateService } from 'internal/src/app/shared/services/modal-state.service';

export type Details = {
  apiKey: string;
  acsUrl: string;
  accountId: number;
  environmentUrl: string;
  enrollmentId: string;
  paReq: string;
  basicRequest: TokenizeRequest | SavedCardTokenizeRequest;
  clientInfo: ClientInfo;
};

type SavedCardAuthenticationRequest = AuthenticationRequest & {
  singleUseProfileToken: string;
};

const AUTHENTICATE_URI = 'checkout/api/v1/three-d-secure/authentications/';
const SAVED_CARD_AUTHENTICATE_URI = 'checkout/api/v1/card/three-d-secure/authentications/';

@Injectable()
export class AuthenticationService {
  constructor(
    private modalStateService: ModalStateService,
    private errorHandlerService: ErrorHandlerService,
    private setupConfigProvider: SetupConfigProvider,
    private logger: InternalLoggerService,
  ) {}

  public redirectToBankUrl(
    details: Details,
    errorCallback: CommunicationErrorCallback,
    successCallback: (token: string) => void,
  ): void {
    const formDetails: FormDetails = this.constructFormDetails(details);
    this.modalStateService.isModalVisible = false;
    const iframeWindow: Window = ThreeDSHtmlUtil.openBankIframeMock(formDetails, (error: Function) => {
      this.modalStateService.isModalVisible = true;
      this.modalStateService.setModalState(ModalState.DEFAULT);
      if (error && error().code === '9042') {
        this.logger.log(LogMessage.createAbortedAuthenticationError());
      }
      errorCallback({ error: error(), type: ErrorType.Callback });
    });
    this.logger.log(LogMessage.createSuccessfulRedirectToAcsServerMessage());
    getCommunication().on(CommunicationEvent.THREEDS_FINISHED, iframeWindow, (paRes: string) => {
      this.handleThreeDSResult(paRes, details, errorCallback, successCallback);
    });
  }

  private constructFormDetails = (details: Details): FormDetails =>
    ({
      acsUrl: details.acsUrl,
      instanceId: details.clientInfo.correlationId,
      paReq: details.paReq,
      invocationId: details.clientInfo.invocationId,
      assetUrl: details.environmentUrl,
      environmentUrl: `${details.environmentUrl}checkout/`,
      appName: details.clientInfo.appName,
      version: details.clientInfo.version,
    });

  private handleThreeDSResult = (
    paRes: string,
    details: Details,
    errorCallback: CommunicationErrorCallback,
    successCallback: (token: string) => void,
  ): void => {
    if (paRes) {
      this.logger.log(LogMessage.createSuccessfulReceivingOfPaResMessage());
      this.authenticate(paRes, details, errorCallback, successCallback);
    } else {
      this.logger.log(LogMessage.createNoPaResFromAcsMessage());
      this.switchFrom3dsOverlayToCheckout();
      errorCallback({
        message: this.setupConfigProvider.translation.threedsFailError,
        type: ErrorType.Display,
      });
    }
  };

  private authenticate = (
    paRes: string,
    details: Details,
    errorCallback: CommunicationErrorCallback,
    successCallback: (token: string) => void,
  ): void => {
    const request: AuthenticationRequest = this.prepareRequestBody(paRes, details.accountId, details.basicRequest);
    const url: string = this.prepareUrl(
      details.environmentUrl,
      details.enrollmentId,
      (request.card as SavedCard).paymentToken,
    );
    const requestData: RequestData = {
      apiKey: details.apiKey,
      clientInfo: details.clientInfo,
      body: request,
    };
    AjaxRequest.send(
      url,
      requestData,
      (errorResponse: CustomerVaultError, data: string, status: number) => {
        this.switchFrom3dsOverlayToCheckout();
        const error: CommunicationError = this.errorHandlerService.handleBackendError(errorResponse, data, status);
        errorCallback(error);
      },
      (response: BasicResponse) => {
        this.modalStateService.isModalVisible = true;
        if (document.getElementById('paysafe-3ds-overlay')) {
          ThreeDSHtmlUtil.removeThreeDSElements();
          successCallback(response.paymentToken);
        }
      },
    );
  };

  private prepareRequestBody = (
    paRes: string,
    accountId: number,
    request: TokenizeRequest | SavedCardTokenizeRequest,
  ): AuthenticationRequest | SavedCardAuthenticationRequest => {
    const authRequest: AuthenticationRequest | SavedCardAuthenticationRequest = request as any;
    authRequest.threeDSecureAuthentication = {
      paRes,
      accountId,
    };
    return authRequest;
  };

  private switchFrom3dsOverlayToCheckout = (): void => {
    this.modalStateService.isModalVisible = true;
    if (document.getElementById('paysafe-3ds-overlay')) {
      ThreeDSHtmlUtil.removeThreeDSElements();
    }
  };

  private prepareUrl = (environmentUrl: string, enrollmentId: string, paymentToken: string): string => {
    const uri: string = paymentToken ? SAVED_CARD_AUTHENTICATE_URI : AUTHENTICATE_URI;
    return environmentUrl + uri + enrollmentId;
  };
}

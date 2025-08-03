import { apmLinksFilter } from 'internal/src/app/shared/apm/apm-links.filter';
import { ApmRequestService } from 'internal/src/app/shared/apm/apm-request.service';
import { ApmResponseService } from 'internal/src/app/shared/apm/apm-response.service';
import { Injectable } from '@angular/core';
import { InternalLoggerService } from 'internal/src/app/shared/services/internal-logger.service';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import {
  AjaxRequest, CustomerVaultError, HostedError, LogMessage, RequestData,
} from 'hosted-utils';
import {
  ApmError, ApmLink, ApmPaymentLookup, ApmToken,
} from 'internal/src/app/shared/apm/apm.model';
import {
  CommunicationError,
  CommunicationErrorCallback,
  ErrorType,
} from 'internal/src/app/shared/helpers/error-mapping.helper';
import {
  first, map, mergeMap, tap, timeout,
} from 'rxjs/operators';
import {
  Observable, from as observableFromPromise, interval as observableInterval, of as observableOf,
} from 'rxjs';

@Injectable()
export class ApmApiService {
  constructor(
    private setupConfigProvider: SetupConfigProvider,
    private logger: InternalLoggerService,
    private apmRequestService: ApmRequestService,
    private apmResponseService: ApmResponseService,
  ) {}

  public pay(paymentType: string): void {
    const newWindow: Window = window.open(this.concatTabProgressUrl(), '_blank');

    this.tokenize(
      paymentType,
      (communicationError: CommunicationError) => {
        newWindow.close();
        this.apmResponseService.onTokenizationError(communicationError);
      },
      (apmToken: ApmToken) => {
        this.onTokenizationSuccess(newWindow, apmToken, paymentType);
      },
    );
  }

  public createTokenizeUrl(paymentType: string): string {
    return `${this.setupConfigProvider.environment}checkout/api/v1/apm/${paymentType.toLowerCase()}/tokenize`;
  }

  public createLookupUrl(url: string): string {
    const lookupUrl = `${this.setupConfigProvider.environment}checkout/api/v1/apm/lookup`;
    return `${lookupUrl}?lookupUrl=${url}`;
  }

  public tokenize(
    paymentType: string,
    errorCallback: CommunicationErrorCallback,
    successCallback: (data: ApmToken) => void,
  ): void {
    this.logger.log(LogMessage.createTokenizeFunctionCallMessage());

    const requestData: RequestData = this.apmRequestService.createTokenizeRequest(paymentType);
    AjaxRequest.send(
      this.createTokenizeUrl(paymentType),
      requestData,
      (errorResponse: ApmError, data: string, status: number) => {
        const error: CommunicationError = this.createCommunicationError(errorResponse, data, status);
        errorCallback(error);
      },
      (response: ApmToken) => {
        successCallback(response);
      },
      this.isResponseValid,
    );
  }

  public lookup(url: string, paymentType: string): Observable<ApmPaymentLookup> {
    const requestData: RequestData = this.apmRequestService.createLookupRequest();

    const promise: Promise<ApmPaymentLookup> = new Promise<ApmPaymentLookup>(
      (
        resolve: (value?: ApmPaymentLookup | PromiseLike<ApmPaymentLookup>) => void,
        reject: (reason?: any) => void,
      ): void =>
        AjaxRequest.get(
          this.createLookupUrl(url),
          requestData,
          (error: CustomerVaultError, data: string, status: number) => {
            const apmError: ApmError = { data, status };
            reject(apmError);
          },
          (response: ApmPaymentLookup) => {
            response.paymentType = paymentType;
            resolve(response);
          },
        ),
    );

    return observableFromPromise(promise);
  }

  private isResponseValid = (response: any): boolean =>
    response.paymentToken;

  private createCommunicationError = (error: ApmError, data: string, status: number): CommunicationError => {
    if (status) {
      return this.createRemoteError(error, data, status);
    }

    const communicationError: CommunicationError = { type: ErrorType.Display };
    if (error) {
      communicationError.message = error.message;
    }
    return communicationError;
  };

  private createRemoteError = (error: ApmError, data: string, status: number): CommunicationError => {
    if (error) {
      if (status === 400 || status === 403) {
        return { type: ErrorType.Callback, error: HostedError.createAccountConfigurationError() };
      }
    } else if (status) {
      this.logger.log(LogMessage.createParsingResponseErrorMessage(data));
    }

    return {
      message: this.setupConfigProvider.translation.connectionError,
      type: ErrorType.Display,
    };
  };

  private onTokenizationSuccess = (newWindow: Window, apmToken: ApmToken, paymentType: string): void => {
    this.openWindow(newWindow, apmToken)
      .pipe(
        mergeMap((token: ApmToken) =>
          this.waitForWindowClose(newWindow, token)),
        mergeMap((token: ApmToken) =>
          this.lookupPayment(token, paymentType)),
      )
      .subscribe(
        (payment: ApmPaymentLookup) =>
          this.apmResponseService.handlePaymentLookupSuccess(payment),
        (error: ApmError) =>
          this.apmResponseService.handlePaymentLookupFail(error),
      );
  };

  private openWindow = (newWindow: Window, apmToken: ApmToken): Observable<ApmToken> =>
    apmLinksFilter.filterRedirect(apmToken.links).pipe(
      tap((link: ApmLink) => {
        newWindow.location.href = link.href;
      }),
      mergeMap(() =>
        observableOf(apmToken)),
    );

  private waitForWindowClose = (newWindow: Window, apmToken: ApmToken): Observable<ApmToken> =>
    observableInterval(100).pipe(
      timeout(900000),
      mergeMap(() =>
        this.windowClosed(newWindow)),
      first((closed: boolean) =>
        closed),
      map(() =>
        apmToken),
    );

  private lookupPayment = (token: ApmToken, paymentType: string): Observable<ApmPaymentLookup> =>
    apmLinksFilter.filterSelf(token.links).pipe(mergeMap((link: ApmLink) =>
      this.lookup(link.href, paymentType)));

  private windowClosed = (newWindow: Window): Observable<boolean> =>
    observableOf(newWindow.closed);

  private concatTabProgressUrl = (): string =>
    `${this.setupConfigProvider.environment}checkout/${this.setupConfigProvider.version}/progress.html`;
}

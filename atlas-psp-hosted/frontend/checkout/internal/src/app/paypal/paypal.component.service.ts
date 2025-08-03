import { ApmApiService } from 'internal/src/app/shared/apm/apm-api.service';
import { apmLinksFilter } from 'internal/src/app/shared/apm/apm-links.filter';
import { ApmResponseService } from 'internal/src/app/shared/apm/apm-response.service';
import { CommunicationError } from 'internal/src/app/shared/helpers/error-mapping.helper';
import { Environment } from 'hosted-utils';
import { Injectable } from '@angular/core';
import { PaymentTokenMetaInfo } from 'common/communication-contract';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { Subject } from 'rxjs';
import {
  ApmError, ApmLink, ApmPaymentLookup, ApmToken,
} from 'internal/src/app/shared/apm/apm.model';

const production = 'production';
const sandbox = 'sandbox';

@Injectable()
export class PaypalService {
  public error: Subject<any> = new Subject();

  public cancel: Subject<any> = new Subject();

  private lookupUrl: string;

  constructor(
    private apmApiService: ApmApiService,
    private apmResponseService: ApmResponseService,
    private setupConfigProvider: SetupConfigProvider,
  ) {}

  public createPayPalConfig(): any {
    return {
      env: this.environment(),
      locale: this.setupConfigProvider.locale,
      style: {
        size: 'responsive',
        color: 'gold',
        shape: 'rect',
        label: 'pay',
        tagline: false,
        height: 50,
      },
      commit: true,
      payment: (): Promise<string> =>
        this.payment(),
      onAuthorize: (): void =>
        this.onAuthorize(),
      onCancel: (): void =>
        this.cancel.next(),
      onError: (error: any): void =>
        this.error.next(error),
    };
  }

  private payment(): Promise<string> {
    return new Promise<string>(
      (resolve: (value?: string | PromiseLike<string>) => void, reject: (reason?: any) => void): void =>
        this.apmApiService.tokenize(
          PaymentTokenMetaInfo.PAYPAL,
          (communicationError: CommunicationError) => {
            this.apmResponseService.onTokenizationError(communicationError);
            reject();
          },
          (apmToken: ApmToken) => {
            apmLinksFilter.filterSelf(apmToken.links).subscribe(
              (link: ApmLink) => {
                this.lookupUrl = link.href;
                resolve(apmToken.gatewayResponse.id);
              },
              () =>
                reject(),
            );
          },
        ),
    );
  }

  private onAuthorize(): void {
    this.apmApiService.lookup(this.lookupUrl, PaymentTokenMetaInfo.PAYPAL).subscribe(
      (payment: ApmPaymentLookup) =>
        this.apmResponseService.handlePaymentLookupSuccess(payment),
      (error: ApmError) =>
        this.apmResponseService.handlePaymentLookupFail(error),
    );
  }

  private environment(): string {
    return this.setupConfigProvider.environment === Environment.LIVE ? production : sandbox;
  }
}

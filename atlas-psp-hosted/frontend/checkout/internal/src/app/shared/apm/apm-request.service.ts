import { ApmInvocationIdService } from 'internal/src/app/shared/apm/apm-invocation-id.service';
import { Injectable } from '@angular/core';
import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { PaymentMethod } from 'internal/src/app/shared/models/payment-method';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { ApmTokenization, ApmTokenizationDataRequest } from 'internal/src/app/shared/apm/apm.model';
import {
  ClientInfo,
  Environment,
  generateGUID,
  PaymentMethodHeaders,
  PAYSAFE_CHECKOUT,
  RequestData,
} from 'hosted-utils';
import { PaymentTokenMetaInfo, ShippingAddress } from 'common/communication-contract';

@Injectable()
export class ApmRequestService {
  private apmTokenizationRequests: Map<string, Function>;

  constructor(
    private setupConfigProvider: SetupConfigProvider,
    private apmInvocationIdService: ApmInvocationIdService,
    private navigationService: NavigationService,
  ) {
    this.createRequestMaps();
  }

  public createTokenizeRequest(paymentType: string): ApmTokenizationDataRequest {
    const createRequest: Function = this.apmTokenizationRequests.get(paymentType);
    return createRequest();
  }

  public createLookupRequest(): RequestData {
    const requestData: RequestData = {
      apiKey: this.setupConfigProvider.apiKey,
      clientInfo: {
        correlationId: this.setupConfigProvider.instanceId,
        version: this.setupConfigProvider.version,
        appName: PAYSAFE_CHECKOUT,
        invocationId: this.apmInvocationIdService.useExisting(),
        paymentMethodHeaders: this.resolvePaymentMethodHeaders(),
      },
    };

    return requestData;
  }

  private createInteracRequest(): ApmTokenizationDataRequest {
    return this.createPaymentRequest(this.createTokenizationBody(PaymentTokenMetaInfo.INTERAC));
  }

  private createPaysafecardRequest(): ApmTokenizationDataRequest {
    const tokenization: ApmTokenization = this.createTokenizationBody(PaymentTokenMetaInfo.PAYSAFECARD);
    tokenization.paysafecard = {
      consumerId: this.setupConfigProvider.paymentMethodDetails.paysafecard.consumerId,
    };

    return this.createPaymentRequest(tokenization);
  }

  private createPaypalRequest(): ApmTokenizationDataRequest {
    const tokenization: ApmTokenization = this.createTokenizationBody(PaymentTokenMetaInfo.PAYPAL);

    if (this.isShippingPreference()) {
      tokenization.paypal = {
        shippingPreference: this.setupConfigProvider.paymentMethodDetails.paypal.shippingPreference,
      };
    }
    const shippingAddress: ShippingAddress = this.setupConfigProvider.getShippingAddress();
    if (shippingAddress) {
      tokenization.shippingAddress = shippingAddress;
    }

    return this.createPaymentRequest(tokenization);
  }

  private isShippingPreference(): any {
    const { paymentMethodDetails } = this.setupConfigProvider;
    return paymentMethodDetails && paymentMethodDetails.paypal && paymentMethodDetails.paypal.shippingPreference;
  }

  private createPaymentRequest(tokenization: ApmTokenization): ApmTokenizationDataRequest {
    return {
      apiKey: this.setupConfigProvider.apiKey,
      clientInfo: this.createClientInfo(),
      body: tokenization,
    };
  }

  private createTokenizationBody(paymentType: any): ApmTokenization {
    return {
      amount: this.setupConfigProvider.amount,
      currencyCode: this.setupConfigProvider.currency,
      returnLinks: [
        {
          href: this.concatTabClosingUrl(),
          rel: 'default',
        },
      ],
      merchantRefNum: generateGUID(),
      accountId: this.retrieveAccountId(paymentType),
      locale: this.setupConfigProvider.locale.slice(0, 2).toUpperCase(),
    };
  }

  private createClientInfo(): ClientInfo {
    const clientInfo: ClientInfo = {
      correlationId: this.setupConfigProvider.instanceId,
      version: this.setupConfigProvider.version,
      appName: PAYSAFE_CHECKOUT,
      invocationId: this.apmInvocationIdService.generateNew(),
      paymentMethodHeaders: this.resolvePaymentMethodHeaders(),
    };

    return clientInfo;
  }

  private concatTabClosingUrl(): string {
    return `${this.setupConfigProvider.environment}checkout/${this.setupConfigProvider.version}/apm.html`;
  }

  private retrieveAccountId(paymentType: string): string {
    return this.setupConfigProvider.paymentMethodsConfig.find(
      (method: PaymentMethod) =>
        method.paymentMethod === paymentType.toLowerCase(),
    ).accountId;
  }

  private createRequestMaps(): void {
    this.apmTokenizationRequests = new Map<string, Function>();

    this.apmTokenizationRequests.set(PaymentTokenMetaInfo.INTERAC, () =>
      this.createInteracRequest());

    this.apmTokenizationRequests.set(PaymentTokenMetaInfo.PAYSAFECARD, () =>
      this.createPaysafecardRequest());

    this.apmTokenizationRequests.set(PaymentTokenMetaInfo.PAYPAL, () =>
      this.createPaypalRequest());
  }

  private resolvePaymentMethodHeaders(): PaymentMethodHeaders {
    if (this.setupConfigProvider.environment === Environment.LIVE) {
      return undefined;
    }
    if (this.navigationService.currentPaymentMethodComponent === 'paypal') {
      return {
        ...this.setupConfigProvider.paymentMethodHeaders,
        simulator: 'EXTERNAL',
      };
    }
    return this.setupConfigProvider.paymentMethodHeaders;
  }
}

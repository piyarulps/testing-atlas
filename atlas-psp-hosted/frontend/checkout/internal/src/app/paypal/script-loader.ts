import { Injectable } from '@angular/core';
import { PaymentMethod } from 'internal/src/app/shared/models/payment-method';
import { PaymentTokenMetaInfo } from 'common/communication-contract';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { Subject } from 'rxjs';

@Injectable()
export class ScriptLoader {
  payPalScriptLoadedSubject: Subject<void> = new Subject<void>();

  payPalScriptLoaded = false;

  paypalCheckoutUrl = 'https://www.paypalobjects.com/api/checkout.js';

  constructor(private setupConfigProvider: SetupConfigProvider) {}

  public subscribePaymentMethodConfig(): Promise<any> {
    this.setupConfigProvider.subscribeForConfigurationReceived(() =>
      this.loadExternalScripts());
    return Promise.resolve();
  }

  public subscribeForPayPalScriptLoad(callback: () => void): void {
    this.payPalScriptLoadedSubject.asObservable().subscribe(callback);
    if (this.payPalScriptLoaded) {
      this.payPalScriptLoadedSubject.next();
    }
  }

  private loadExternalScripts(): void {
    const payPalScriptIsRequired: PaymentMethod = this.setupConfigProvider.paymentMethodsConfig.find(
      (method: PaymentMethod) =>
        method.paymentMethod.toLowerCase() === PaymentTokenMetaInfo.PAYPAL.toLowerCase(),
    );

    if (payPalScriptIsRequired) {
      this.loadPaypalScript();
    }
  }

  private loadPaypalScript(): void {
    this.appendPaypalScript().then(() => {
      this.payPalScriptLoaded = true;
      this.payPalScriptLoadedSubject.next();
    });
  }

  private appendPaypalScript(): Promise<{}> {
    return new Promise((resolve: (value?: any | PromiseLike<any>) => void): void => {
      const scriptElement: HTMLScriptElement = document.createElement('script');
      scriptElement.id = 'paypal-script';
      scriptElement.src = this.paypalCheckoutUrl;
      scriptElement.onload = resolve;
      document.body.appendChild(scriptElement);
    });
  }
}

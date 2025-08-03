import { ApmResponseService } from 'internal/src/app/shared/apm/apm-response.service';
import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { PaypalService } from 'internal/src/app/paypal/paypal.component.service';
import { ScriptLoader } from 'internal/src/app/paypal/script-loader';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { AfterViewInit, Component } from '@angular/core';

declare let paypal: any;

@Component({
  selector: 'paypal-form',
  templateUrl: './paypal.component.html',
  styleUrls: ['./paypal.component.scss'],
})
export class PaypalComponent implements AfterViewInit {
  loading = true;

  constructor(
    private navigationService: NavigationService,
    private paypalService: PaypalService,
    private apmResponseService: ApmResponseService,
    private scriptLoader: ScriptLoader,
    public setupConfigProvider: SetupConfigProvider,
  ) {}

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.subscribeListeners();
    });
  }

  private subscribeListeners = (): void => {
    this.navigationService.subscribeForCurrentRouteNavigation(() => {
      this.removePaypalButton();
      this.renderPayPalButton();
    });

    this.scriptLoader.subscribeForPayPalScriptLoad(() => {
      this.loading = false;
      this.renderPayPalButton();
    });

    this.paypalService.error.subscribe(() => {
      this.apmResponseService.moveToFailureScreen();
    });
  };

  private renderPayPalButton = (): void => {
    if (this.scriptLoader.payPalScriptLoaded) {
      paypal.Button.render(this.paypalService.createPayPalConfig(), '#paypal-button');
    }
  };

  private removePaypalButton = (): void => {
    const paypalButton: HTMLElement = document.getElementById('paypal-button');
    while (paypalButton.firstChild) {
      paypalButton.removeChild(paypalButton.firstChild);
    }
  };
}

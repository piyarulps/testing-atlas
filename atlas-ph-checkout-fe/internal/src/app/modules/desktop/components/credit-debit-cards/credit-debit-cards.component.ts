import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { GlobalStateService } from '../../../../../services/global-state.service';
import { ConfigService } from '../../../../services/config.service';
import { PaymentFailureService } from './../../../../services/payment-failure.service';
import { SetupConfigProvider } from './../../../../services/setup-config.provider';
import { BaseCreditDebitCardsComponent } from './../../../shared/components/credit-debit-cards/base-credit-debit-cards.component';

@Component({
  selector: 'app-credit-debit-cards',
  templateUrl: 'credit-debit-cards.component.html',
  styleUrls: ['credit-debit-cards.component.scss']
})
export class CreditDebitComponent extends BaseCreditDebitCardsComponent {
  constructor(
    protected globalStateService: GlobalStateService,
    public setupConfigProvider: SetupConfigProvider,
    protected configService: ConfigService,
    protected paymentFailureService: PaymentFailureService,
    protected router: Router
  ) {
    super(
      globalStateService,
      setupConfigProvider,
      configService,
      paymentFailureService,
      router
    );
  }
}

import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { UtilService } from '../../../../services/util.service';
import { GlobalStateService } from './../../../../../services/global-state.service';
import { PAYMENT_METHODS } from './../../../../constants/payment-methods';
import { ConfigService } from './../../../../services/config.service';
import { PaymentFailureService } from './../../../../services/payment-failure.service';
import { SetupConfigProvider } from './../../../../services/setup-config.provider';
import { BaseCreditDebitCardsComponent } from './../../../shared/components/credit-debit-cards/base-credit-debit-cards.component';

@Component({
  selector: 'mobile-app-credit-debit-cards',
  templateUrl: 'mobile-credit-debit-cards.component.html',
  styleUrls: ['mobile-credit-debit-cards.component.scss']
})
export class MobileCreditDebitComponent extends BaseCreditDebitCardsComponent {
  allPaymentMethods: any[] ;
  newCardObject: any = {};
  savedCardsObject: any = {};
  SAVED_CARDS_IMAGES_HEIGHT = '15px';
  PAYMENT_SELECTION_TIME_IN_MS = 100;

  constructor(
    protected globalStateService: GlobalStateService,
    public setupConfigProvider: SetupConfigProvider,
    protected configService: ConfigService,
    protected paymentFailureService: PaymentFailureService,
    protected router: Router,
    private utilService: UtilService
  ) {
    
    super(
      globalStateService,
      setupConfigProvider,
      configService,
      paymentFailureService,
      router
    );
    this.allPaymentMethods = this.utilService.clone(PAYMENT_METHODS);
  }

  ngOnInit() {
    super.ngOnInit();
    this.newCardObject = this.allPaymentMethods.find(
      (x: any) => x.id === 'card'
    );
    if (this.newCardObject) {
      this.savedCardsObject = this.utilService.clone(this.newCardObject);
      this.savedCardsObject.image =
        this.setupConfigProvider.imageBank.savedCardsLogo;
      this.savedCardsObject.height = this.SAVED_CARDS_IMAGES_HEIGHT;
      this.newCardObject.image =
        this.setupConfigProvider.imageBank.mobNewCardsLogo;
    }
  }

  toggleView(toggledView: string) {
    super.toggleView(toggledView);
  }
}

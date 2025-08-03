import { Component } from '@angular/core';
import { WhitelabellingService } from '../../../../services/whitelabelling.service';
import { GlobalStateService } from './../../../../../services/global-state.service';
import { ConfigService } from './../../../../services/config.service';
import {
  EVENT_TYPES,
  EventService
} from './../../../../services/event.service';
import { SetupConfigProvider } from './../../../../services/setup-config.provider';
import { UtilService } from './../../../../services/util.service';
import { BasePaymentTypesComponent } from './../../../shared/components/payment-types/base-payment-types.component';

@Component({
  selector: 'app-payment-details',
  templateUrl: 'payment-details.component.html',
  styleUrls: ['payment-details.component.scss']
})
export class PaymentDetailsComponent extends BasePaymentTypesComponent {
  constructor(
    protected utilService: UtilService,
    protected eventService: EventService,
    public setupConfigProvider: SetupConfigProvider,
    protected configService: ConfigService,
    protected globalStateService: GlobalStateService,
    protected whitelabellingService: WhitelabellingService
  ) {
    super(
      utilService,
      eventService,
      setupConfigProvider,
      configService,
      globalStateService,
      whitelabellingService
    );
  }

  arrangeSavedCards() {
    super.arrangeSavedCards();
    if (
      this.paymentMethods.length === 1 &&
      this.paymentMethods[0].id === 'card' &&
      this.savedCardsCount === 0 &&
      this.isPayOut &&
      this.setupConfigProvider.accountConfiguration
        .allowOnlySavedCardsForWithdrawl
    ) {
      this.mainMessage =
        'Sorry, we are not able to retrieve any saved cards for withdrawal.' +
        ' Please do a deposit and save the card for it to appear in withdraw';
    }
  }

  protected selectPaymentMethod(event: any, payment: any): void {
    super.selectPaymentMethod(event, payment);
    this.eventService.emit({
      type: EVENT_TYPES.HIDE_ALERT,
      data: null
    });
  }
}

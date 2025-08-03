import { Component } from '@angular/core';
import { GlobalStateService } from '../../../../../services/global-state.service';
import { ConfigService } from '../../../../services/config.service';
import { EventService } from '../../../../services/event.service';
import { UtilService } from '../../../../services/util.service';
import { SetupConfigProvider } from './../../../../services/setup-config.provider';
import { WhitelabellingService } from './../../../../services/whitelabelling.service';
import { BasePaymentTypesComponent } from './../../../shared/components/payment-types/base-payment-types.component';

@Component({
  selector: 'app-payment-types-holder',
  templateUrl: 'payment-types-holder.component.html',
  styleUrls: ['payment-types-holder.component.scss']
})
export class PaymentTypesHolderComponent extends BasePaymentTypesComponent {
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

  protected selectPaymentMethod(event: any, payment: any): void {
    super.selectPaymentMethod(event, payment);
    setTimeout(() => {
      const element = document.querySelector(`#${payment.id}`);
      if (element) {
        element.scrollIntoView();
      }
    }, 100);
  }
}

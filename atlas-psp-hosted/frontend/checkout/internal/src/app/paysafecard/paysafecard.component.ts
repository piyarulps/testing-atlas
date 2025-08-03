import { ApmApiService } from 'internal/src/app/shared/apm/apm-api.service';
import { ClickProcessingService } from 'internal/src/app/shared/services/click-processing.service';
import { PaymentTokenMetaInfo } from 'common/communication-contract';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { Component, OnInit } from '@angular/core';
import { ModalState, ModalStateService } from 'internal/src/app/shared/services/modal-state.service';

@Component({
  selector: 'paysafecard-form',
  templateUrl: './paysafecard.component.html',
  styleUrls: ['./paysafecard.component.scss'],
})
export class PaysafecardComponent implements OnInit {
  componentState = 'shown';

  constructor(
    private modalStateService: ModalStateService,
    private clickProcessingService: ClickProcessingService,
    private apmApiService: ApmApiService,
    public setupConfigProvider: SetupConfigProvider,
  ) {}

  ngOnInit(): void {
    this.clickProcessingService.onPayButtonClick((): void => {
      this.modalStateService.setModalState(ModalState.PENDING);
      this.apmApiService.pay(PaymentTokenMetaInfo.PAYSAFECARD);
    });
  }
}

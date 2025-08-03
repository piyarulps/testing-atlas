import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { UtilService } from './../../../../services/util.service';

import { ConfigService } from '../../../../services/config.service';
import { SetupConfigProvider } from '../../../../services/setup-config.provider';
import { CommunicationProvider } from './../../../../services/communication.provider';

@Component({
  selector: 'app-payment-success',
  templateUrl: './payment-success.component.html',
  styleUrls: ['./payment-success.component.scss']
})
export class PaymentSuccessComponent implements OnInit {
  customMessage: string;
  isMobileLayout: boolean;
  isPayout = false;

  constructor(
    public activatedRoute: ActivatedRoute,
    public setupConfigProvider: SetupConfigProvider,
    private communicationProvider: CommunicationProvider,
    private configService: ConfigService,
    public translate: TranslateService,
    private utilService: UtilService
  ) {
    this.translate.use(
      this.utilService.validateLanguage(this.setupConfigProvider.locale)
    );
    this.setMessage();
  }

  setMessage() {
    const customMessage =
      this.activatedRoute.snapshot.queryParams.customMessage;
    if (customMessage === 'undefined') {
      this.customMessage = undefined;
    } else {
      this.customMessage = customMessage;
    }
  }

  ngOnInit() {
    this.isMobileLayout = this.configService.getLayout() === 'mobile';
    this.isPayout = this.setupConfigProvider.payout;
  }

  close() {
    this.communicationProvider.sendClose();
  }
}

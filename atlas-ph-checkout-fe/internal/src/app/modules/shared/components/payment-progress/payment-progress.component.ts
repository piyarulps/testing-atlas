import { Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import { ConfigService } from '../../../../services/config.service';
import { EventData } from '../../../../services/event.service';
import { SetupConfigProvider } from './../../../../services/setup-config.provider';
import { UtilService } from './../../../../services/util.service';

@Component({
  selector: 'app-payment-progress',
  templateUrl: './payment-progress.component.html',
  styleUrls: ['./payment-progress.component.scss']
})
export class PaymentProgressComponent implements OnInit {
  constructor(
    public translate: TranslateService,
    private utilService: UtilService,
    public setupConfigProvider: SetupConfigProvider,
    private configService: ConfigService
  ) {
    this.translate.use(
      this.utilService.validateLanguage(this.setupConfigProvider.locale)
    );
  }

  @Input()
  data: EventData;
  isMobileLayout: boolean = false;
  isLoaderVisible: boolean = false;
  ngOnInit() {
    this.isMobileLayout = this.configService.getLayout() === 'mobile';
    this.isLoaderVisible = true;
  }
}

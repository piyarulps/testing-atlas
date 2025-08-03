import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { SetupConfigProvider } from './../../../../services/setup-config.provider';
import { UtilService } from './../../../../services/util.service';

@Component({
  selector: 'app-alert',
  templateUrl: './alert.component.html',
  styleUrls: ['./alert.component.scss']
})
export class AlertComponent {
  @Input()
  type: string;

  @Input()
  message: string;

  @Output()
  close: EventEmitter<any> = new EventEmitter();

  constructor(
    public translate: TranslateService,
    private utilService: UtilService,
    public setupConfig: SetupConfigProvider
  ) {
    this.translate.use(
      this.utilService.validateLanguage(this.setupConfig.locale)
    ); // To be moved to setupConfig
  }
}

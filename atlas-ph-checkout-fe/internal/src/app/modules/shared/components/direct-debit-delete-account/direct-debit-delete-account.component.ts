import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { SetupConfigProvider } from '../../../../services/setup-config.provider';
import { UtilService } from '../../../../services/util.service';

import { ConfigService } from '../../../../services/config.service';

@Component({
  selector: 'app-direct-debit-delete-account',
  templateUrl: './direct-debit-delete-account.component.html',
  styleUrls: ['./direct-debit-delete-account.component.scss']
})
export class DirectDebitDeleteAccountComponent implements OnInit {
  @Input() accountLastDigits: string;
  @Output() ok = new EventEmitter();
  @Output() cancel = new EventEmitter();
  isMobileLayout: boolean;

  constructor(
    public translate: TranslateService,
    private utilService: UtilService,
    public setupConfigProvider: SetupConfigProvider,
    public configService: ConfigService
  ) {
    this.translate.use(
      this.utilService.validateLanguage(this.setupConfigProvider.locale)
    );
  }

  ngOnInit(): void {
    this.isMobileLayout = this.configService.getLayout() === 'mobile';
  }

  confirmDelete(isConfirmed: boolean) {
    if (isConfirmed) {
      this.ok.emit();
    } else {
      this.cancel.emit();
    }
  }
}

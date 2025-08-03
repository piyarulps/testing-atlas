import { Component } from '@angular/core';
import { GlobalStateService } from '../../../../../services/global-state.service';
import { ConfigService } from '../../../../services/config.service';
import { SetupConfigProvider } from '../../../../services/setup-config.provider';
import { BaseDirectDebitComponent } from '../../../shared/components/direct-debit/base-direct-debit.component';
@Component({
  selector: 'mobile-app-direct-debit',
  templateUrl: './mobile-direct-debit.component.html',
  styleUrls: ['./mobile-direct-debit.component.scss']
})
export class MobileDirectDebitComponent extends BaseDirectDebitComponent {
  constructor(
    public setupConfigProvider: SetupConfigProvider,
    protected globalStateService: GlobalStateService,
    protected configService: ConfigService
  ) {
    super(setupConfigProvider, globalStateService, configService);
  }
}

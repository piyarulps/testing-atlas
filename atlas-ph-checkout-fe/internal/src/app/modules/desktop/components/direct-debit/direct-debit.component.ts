import { Component } from '@angular/core';
import { GlobalStateService } from '../../../../../services/global-state.service';
import { ConfigService } from '../../../../services/config.service';
import { SetupConfigProvider } from '../../../../services/setup-config.provider';
import { BaseDirectDebitComponent } from '../../../shared/components/direct-debit/base-direct-debit.component';

@Component({
  selector: 'app-direct-debit',
  templateUrl: './direct-debit.component.html',
  styleUrls: ['./direct-debit.component.scss']
})
export class DirectDebitComponent extends BaseDirectDebitComponent {
  constructor(
    public setupConfigProvider: SetupConfigProvider,
    protected globalStateService: GlobalStateService,
    protected configService: ConfigService
  ) {
    super(setupConfigProvider, globalStateService, configService);
  }
}

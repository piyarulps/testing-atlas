import { OnInit, Directive } from '@angular/core';
import { Subscription } from 'rxjs';
import { GlobalStateService } from '../../../../../services/global-state.service';
import { ConfigService } from '../../../../services/config.service';
import { SavedPaymentHandle } from '../../../../services/customer-saved-details.service';
import { SetupConfigProvider } from '../../../../services/setup-config.provider';
import { processSavedAccounts } from '../../../../utils/direct-debit.utils';

@Directive()
export abstract class BaseDirectDebitComponent implements OnInit {
  savedAccountsCount = -1;
  showAddCards = true;
  savedDetailsSubscription: Subscription;
  savedAccountsLoadingFailed: boolean;
  loaderEnabled: boolean;
  isMobileLayout: boolean;
  isPayOut: boolean;
  savedAccounts: SavedPaymentHandle[] = [];
  views: { [key: string]: boolean } = {
    savedAccounts: false,
    newAccount: false
  };
  constructor(
    public setupConfigProvider: SetupConfigProvider,
    protected globalStateService: GlobalStateService,
    protected configService: ConfigService
  ) {}

  ngOnInit() {
    this.loaderEnabled = true;
    this.isMobileLayout = this.configService.getLayout() === 'mobile';
    this.isPayOut = this.setupConfigProvider.payout;
    this.arrangeSavedAccounts();
    this.savedDetailsSubscription =
      this.setupConfigProvider.savedCustomerDetails$.subscribe(() => {
        this.arrangeSavedAccounts();
      });
  }

  arrangeSavedAccounts() {
    const deletedPaymentHandlesIds =
      this.globalStateService.getDeletedPaymentHandleIds();
    this.savedAccountsLoadingFailed =
      this.setupConfigProvider.savedCardsLoadingFailed;
    this.savedAccounts = processSavedAccounts(
      this.setupConfigProvider.getSavedPaymentHandles(),
      this.setupConfigProvider.directDebitType
    );
    this.savedAccounts = this.savedAccounts.filter(
      (v) => deletedPaymentHandlesIds.indexOf(v.id) === -1
    );
    this.savedAccountsCount = this.savedAccounts.length;
    this.toggleView(
      this.savedAccounts.length === 0 ? 'newAccount' : 'savedAccounts'
    );
    this.loaderEnabled = false;
  }

  toggleView(toggledView: string) {
    Object.keys(this.views).forEach((view) => {
      if (view === toggledView) {
        this.views[view] = !this.views[view];
      } else {
        this.views[view] = view === toggledView;
        if (toggledView === 'newAccount') {
          setTimeout(() => {
            if (
              this.savedAccountsCount > 0 &&
              document.getElementById('add-new-card')
            ) {
              document.getElementById('add-new-card').scrollIntoView();
            }
          }, 600);
        }
      }
    });
  }
}

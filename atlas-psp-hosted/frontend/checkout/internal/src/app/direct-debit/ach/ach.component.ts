import { AccountDetailsComponent } from 'internal/src/app/direct-debit/account-details-component';
import { CommunicationError } from 'internal/src/app/shared/helpers/error-mapping.helper';
import { TokenizationService } from 'internal/src/app/direct-debit/tokenization.service';
import { AfterViewChecked, Component } from '@angular/core';

@Component({
  selector: 'direct-debit-ach',
  templateUrl: './ach.component.html',
  styleUrls: ['../direct-debit.component.scss'],
  providers: [TokenizationService],
})
export class AchComponent extends AccountDetailsComponent implements AfterViewChecked {
  routingNumber = '';

  accountType = '';

  isSelected = false;

  accountTypes: { [key: string]: string } = {
    [this.setupConfigProvider.translation.directDebitAccountTypeChecking]: 'CHECKING',
    [this.setupConfigProvider.translation.directDebitAccountTypeSavings]: 'SAVINGS',
    [this.setupConfigProvider.translation.directDebitAccountTypeLoan]: 'LOAN',
  };

  accountTypeKeys: string[] = Object.keys(this.accountTypes);

  tokenize(): void {
    this.tokenizationService.tokenizeAch(
      this.accountNumber,
      this.routingNumber,
      this.accountTypes[this.accountType],
      this.accountHolderName,
      (communicationError: CommunicationError) => {
        this.onTokenizationError(communicationError);
      },
      (token: string) => {
        this.onTokenizationSuccess(token);
      },
    );
  }

  ngAfterViewChecked(): void {
    this.formElementId = 'ach-form';
  }
}

import { AccountDetailsComponent } from 'internal/src/app/direct-debit/account-details-component';
import { CommunicationError } from 'internal/src/app/shared/helpers/error-mapping.helper';
import { TokenizationService } from 'internal/src/app/direct-debit/tokenization.service';
import { AfterViewChecked, Component } from '@angular/core';

@Component({
  selector: 'direct-debit-eft',
  templateUrl: './eft.component.html',
  styleUrls: ['../direct-debit.component.scss'],
  providers: [TokenizationService],
})
export class EftComponent extends AccountDetailsComponent implements AfterViewChecked {
  transitNumber = '';

  institutionId = '';

  tokenize(): void {
    this.tokenizationService.tokenizeEft(
      this.accountNumber,
      this.transitNumber,
      this.institutionId,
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
    this.formElementId = 'eft-form';
  }
}

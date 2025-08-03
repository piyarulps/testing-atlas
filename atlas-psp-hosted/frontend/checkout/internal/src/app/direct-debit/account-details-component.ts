import { ClickProcessingService } from 'internal/src/app/shared/services/click-processing.service';
import { CommunicationProvider } from 'internal/src/app/shared/providers/communication.provider';
import { InternalLoggerService } from 'internal/src/app/shared/services/internal-logger.service';
import { LogMessage } from 'hosted-utils';
import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { PaymentTokenMetaInfo } from 'common/communication-contract';
import { Route } from 'internal/src/app/routing/routing';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { TokenizationService } from 'internal/src/app/direct-debit/tokenization.service';
import { ValidationService } from 'internal/src/app/direct-debit/validation.service';
import { CheckoutFormState, ModalState, ModalStateService } from 'internal/src/app/shared/services/modal-state.service';
import { CommunicationError, ErrorType } from 'internal/src/app/shared/helpers/error-mapping.helper';
import { Component, OnInit } from '@angular/core';

interface Tokenizeable {
  tokenize(): void;
}

@Component({
  template: '<div></div>',
})
export class AccountDetailsComponent implements OnInit, Tokenizeable {
  formElementId = '';

  accountNumber = '';

  accountHolderName = '';

  initialAccountHolderName = '';

  constructor(
    private communication: CommunicationProvider,
    private logger: InternalLoggerService,
    private clickProcessingService: ClickProcessingService,
    private navigationService: NavigationService,
    private validationService: ValidationService,
    public tokenizationService: TokenizationService,
    public setupConfigProvider: SetupConfigProvider,
    public modalStateService: ModalStateService,
  ) {
    this.accountHolderName = this.setupConfigProvider.getHolderName();
    this.initialAccountHolderName = this.setupConfigProvider.getHolderName();
  }

  ngOnInit(): void {
    this.clickProcessingService.onPayButtonClick((): void => {
      if (!this.validationService.areFieldsValid(this.formElementId)) {
        this.modalStateService.setModalState(ModalState.SHAKE);
      } else {
        this.modalStateService.setModalState(ModalState.PENDING);
        this.setSuccessDetailsMessage();
        this.tokenize();
      }
    });
  }

  onTokenizationSuccess = (token: string): void => {
    this.logger.log(LogMessage.createReceivedTokenMessage());
    this.communication.sendTokenizationResult(null, token, PaymentTokenMetaInfo.DIRECT_DEBIT, null, null);
  };

  onTokenizationError = (communicatonError: CommunicationError): void => {
    if (communicatonError.type === ErrorType.Display) {
      this.modalStateService.paymentNote = communicatonError.message;
      this.modalStateService.setCheckoutFormState(CheckoutFormState.FAILURE_RESULT);
      this.navigationService.navigate(Route.PAYMENT_RESULT);
    } else if (communicatonError.type === ErrorType.Callback) {
      this.communication.sendTokenizationResult(communicatonError.error, null, null, null, null);
    } else if (communicatonError.type === ErrorType.Fields) {
      this.validationService.handleInvalidFieldsStateChange(communicatonError.invalidFields);
      this.modalStateService.setModalState(ModalState.SHAKE);
    }
  };

  // eslint-disable-next-line
  tokenize(): void {}

  private setSuccessDetailsMessage = (): void => {
    const visibleDigitsLength: number = this.accountNumber.length > 5 ? 4 : this.accountNumber.length - 2;
    const maskedRegExp = new RegExp(`.(?=.{${visibleDigitsLength},}$)`, 'g');
    const maskedAccountNumber: string = this.accountNumber.replace(maskedRegExp, '*');
    this.modalStateService.paymentResultSuccessDetails = this.setupConfigProvider.translation.directDebitResultCharged(
      this.setupConfigProvider.displayCurrency,
      this.setupConfigProvider.displayAmount,
      maskedAccountNumber,
    );
  };
}

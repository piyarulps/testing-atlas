import { CommunicationProvider } from 'internal/src/app/shared/providers/communication.provider';
import { Injectable } from '@angular/core';
import { InternalLoggerService } from 'internal/src/app/shared/services/internal-logger.service';
import { LogMessage } from 'hosted-utils';
import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { PaymentResultService } from 'internal/src/app/shared/services/payment-result.service';
import { Route } from 'internal/src/app/routing/routing';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { ApmError, ApmPaymentLookup } from 'internal/src/app/shared/apm/apm.model';
import { CheckoutFormState, ModalState, ModalStateService } from 'internal/src/app/shared/services/modal-state.service';
import { CommunicationError, ErrorType } from 'internal/src/app/shared/helpers/error-mapping.helper';

@Injectable()
export class ApmResponseService {
  private paymentLookups: { [paymentTye: string]: (payment: ApmPaymentLookup) => void };

  constructor(
    private communication: CommunicationProvider,
    private logger: InternalLoggerService,
    private modalStateService: ModalStateService,
    private navigationService: NavigationService,
    private paymentResultService: PaymentResultService,
    public setupConfigProvider: SetupConfigProvider,
  ) {
    this.createPaymentLookups();
  }

  public onTokenizationError(communicationError: CommunicationError): void {
    if (communicationError.type === ErrorType.Display) {
      this.paymentResultService.handleError(communicationError);
    } else if (communicationError.type === ErrorType.Callback) {
      this.communication.sendTokenizationResult(communicationError.error, null, null, null, null);
    } else {
      this.modalStateService.paymentNote = this.setupConfigProvider.translation.apmGeneralError;
      this.modalStateService.setCheckoutFormState(CheckoutFormState.FAILURE_RESULT);
      this.navigationService.navigate(Route.PAYMENT_RESULT);
    }
  }

  public handlePaymentLookupSuccess(payment: ApmPaymentLookup): void {
    const paymentLookup: Function = this.paymentLookups[payment.status];
    if (paymentLookup) {
      paymentLookup(payment);
    } else {
      this.moveToFailureScreen();
    }
  }

  public handlePaymentLookupFail(error: ApmError): void {
    if (error && error.status) {
      this.logger.log(LogMessage.createParsingResponseErrorMessage(error.data));
      const communicationError: CommunicationError = {
        message: this.setupConfigProvider.translation.connectionError,
        type: ErrorType.Display,
      };
      this.onTokenizationError(communicationError);
    } else {
      this.moveToFailureScreen();
    }
  }

  public moveToFailureScreen(): void {
    const communicationError: CommunicationError = {
      message: this.setupConfigProvider.translation.apmGeneralError,
      type: ErrorType.Display,
    };
    this.onTokenizationError(communicationError);
  }

  private stopPaymentButtonSpin(): void {
    this.modalStateService.setModalState(ModalState.DEFAULT);
  }

  private sendTokenToMerchant(payment: ApmPaymentLookup): void {
    this.logger.log(LogMessage.createReceivedTokenMessage());
    this.communication.sendTokenizationResult(null, payment.paymentToken, payment.paymentType, null, null);
  }

  private createPaymentLookups(): void {
    this.paymentLookups = {
      WAITING_FINALIZATION: (payment: ApmPaymentLookup): void => {
        this.sendTokenToMerchant(payment);
      },
      CANCELLED: (): void => {
        this.stopPaymentButtonSpin();
      },
    };
  }
}

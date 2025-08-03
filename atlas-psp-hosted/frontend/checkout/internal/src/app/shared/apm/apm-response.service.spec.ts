import { ApmPaymentLookup } from 'internal/src/app/shared/apm/apm.model';
import { ApmResponseService } from 'internal/src/app/shared/apm/apm-response.service';
import { CheckoutDetailsService } from 'internal/src/app/shared/services/checkout-details.service';
import { CommunicationProvider } from 'internal/src/app/shared/providers/communication.provider';
import { InternalLoggerService } from 'internal/src/app/shared/services/internal-logger.service';
import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { PaymentResultService } from 'internal/src/app/shared/services/payment-result.service';
import { PaymentTokenMetaInfo } from 'common/communication-contract';
import { Route } from 'internal/src/app/routing/routing';
import { RouterTestingModule } from '@angular/router/testing';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { TestBed } from '@angular/core/testing';
import { CheckoutFormState, ModalState, ModalStateService } from 'internal/src/app/shared/services/modal-state.service';
import { CommunicationError, ErrorType } from 'internal/src/app/shared/helpers/error-mapping.helper';
import {
  HostedError, HostedErrorEntity, LogMessageEntity, LogType,
} from 'hosted-utils';

describe('[UNIT TEST] ApmResponseService.', () => {
  const errorMessage = 'error message';

  let hostedError: HostedErrorEntity;

  let apmResponseService: ApmResponseService;
  let modalStateService: ModalStateService;
  let communicationProvider: CommunicationProvider;
  let internalLoggerService: InternalLoggerService;
  let navigationService: NavigationService;
  let setupConfigProvider: SetupConfigProvider;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [
        ApmResponseService,
        ModalStateService,
        CommunicationProvider,
        InternalLoggerService,
        NavigationService,
        SetupConfigProvider,
        PaymentResultService,
        CheckoutDetailsService,
      ],
    });

    createServices();
    createSpies();
  });

  it('should navigate to the failure screen', () => {
    const error: CommunicationError = {
      type: ErrorType.Display,
      message: errorMessage,
    };

    apmResponseService.onTokenizationError(error);

    expect(modalStateService.paymentNote).toBe(errorMessage);
    expect(modalStateService.setCheckoutFormState).toHaveBeenCalledWith(CheckoutFormState.FAILURE_RESULT);
    expect(navigationService.navigate).toHaveBeenCalledWith(Route.PAYMENT_RESULT);
  });

  it('should notify the merchant on callback error', () => {
    const error: CommunicationError = {
      type: ErrorType.Callback,
      error: errorMessage as any,
    };

    apmResponseService.onTokenizationError(error);

    expect(communicationProvider.sendTokenizationResult).toHaveBeenCalledWith(error.error, null, null, null, null);
  });

  it('should show failure result page with defined message', () => {
    const error: CommunicationError = {
      type: ErrorType.Display,
      message: 'the message',
    };

    apmResponseService.onTokenizationError(error);

    expect(modalStateService.paymentNote).toBe('the message');
    expect(modalStateService.setCheckoutFormState).toHaveBeenCalledWith(CheckoutFormState.FAILURE_RESULT);
    expect(navigationService.navigate).toHaveBeenCalledWith(Route.PAYMENT_RESULT);
  });

  it('should show failure result page with general APM error message', () => {
    const error: CommunicationError = {
      type: ErrorType.Fields,
      message: 'the message',
    };

    apmResponseService.onTokenizationError(error);

    expect(modalStateService.paymentNote).toBe('Please try again or select a different payment method.');
    expect(modalStateService.setCheckoutFormState).toHaveBeenCalledWith(CheckoutFormState.FAILURE_RESULT);
    expect(navigationService.navigate).toHaveBeenCalledWith(Route.PAYMENT_RESULT);
  });

  it('should send token to merchant', () => {
    const payment: ApmPaymentLookup = {
      paymentToken: 'theToken',
      status: 'WAITING_FINALIZATION',
      paymentType: PaymentTokenMetaInfo.PAYSAFECARD,
    };

    apmResponseService.handlePaymentLookupSuccess(payment);

    const messageEntity: LogMessageEntity = new LogMessageEntity(
      LogType.CONVERSION,
      'Successful receiving of payment token.',
    );
    expect(internalLoggerService.log).toHaveBeenCalledWith(messageEntity);
    expect(communicationProvider.sendTokenizationResult).toHaveBeenCalledWith(
      null,
      payment.paymentToken,
      payment.paymentType,
      null,
      null,
    );
  });

  it('should stop payment button to spin', () => {
    spyOn(modalStateService, 'setModalState');
    const payment: ApmPaymentLookup = {
      paymentToken: 'theToken',
      status: 'CANCELLED',
      paymentType: PaymentTokenMetaInfo.PAYSAFECARD,
    };

    apmResponseService.handlePaymentLookupSuccess(payment);

    expect(modalStateService.setModalState).toHaveBeenCalledWith(ModalState.DEFAULT);
  });

  it('should move to failure screen', () => {
    spyOn(modalStateService, 'setModalState');
    const payment: ApmPaymentLookup = {
      paymentToken: 'theToken',
      status: undefined,
      paymentType: PaymentTokenMetaInfo.PAYSAFECARD,
    };

    apmResponseService.handlePaymentLookupSuccess(payment);

    expect(modalStateService.paymentNote).toBe(setupConfigProvider.translation.apmGeneralError);
    expect(modalStateService.setCheckoutFormState).toHaveBeenCalledWith(CheckoutFormState.FAILURE_RESULT);
    expect(navigationService.navigate).toHaveBeenCalledWith(Route.PAYMENT_RESULT);
  });

  it('should handle payment lookup failure', () => {
    apmResponseService.handlePaymentLookupFail({});

    expect(modalStateService.paymentNote).toBe('Please try again or select a different payment method.');
    expect(modalStateService.setCheckoutFormState).toHaveBeenCalledWith(CheckoutFormState.FAILURE_RESULT);
    expect(navigationService.navigate).toHaveBeenCalledWith(Route.PAYMENT_RESULT);
  });

  it('should handle payment lookup network failure', () => {
    apmResponseService.handlePaymentLookupFail({ status: 401 });

    expect(modalStateService.paymentNote).toBe(
      'Connection problem detected. Please check your network connection and try again.',
    );
    expect(modalStateService.setCheckoutFormState).toHaveBeenCalledWith(CheckoutFormState.FAILURE_RESULT);
    expect(navigationService.navigate).toHaveBeenCalledWith(Route.PAYMENT_RESULT);
  });

  function createServices(): void {
    apmResponseService = TestBed.get(ApmResponseService);
    modalStateService = TestBed.get(ModalStateService);
    communicationProvider = TestBed.get(CommunicationProvider);
    internalLoggerService = TestBed.get(InternalLoggerService);
    navigationService = TestBed.get(NavigationService);
    setupConfigProvider = TestBed.get(SetupConfigProvider);
  }

  function createSpies(): void {
    hostedError = new HostedErrorEntity('9002', errorMessage, errorMessage);

    spyOn(modalStateService, 'setCheckoutFormState');
    spyOn(navigationService, 'navigate');
    spyOn(HostedError, 'createInvalidResponseError').and.returnValue(hostedError);
    spyOn(communicationProvider, 'sendTokenizationResult');
    spyOn(internalLoggerService, 'log');
  }
});

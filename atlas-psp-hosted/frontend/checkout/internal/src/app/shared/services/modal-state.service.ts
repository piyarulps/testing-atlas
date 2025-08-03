import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

export const ModalState: any = {
  DEFAULT: 'default',
  HIDDEN: 'hidden',
  SHAKE: 'shake',
  PENDING: 'pending',
  DISABLED: 'disabled',
};

export namespace CheckoutFormState {
  export const ACTIVE = 'active';
  export const FAILURE_RESULT = 'failure_result';
  export const SUCCESS_RESULT = 'success_result';
  export const FAILURE_RESULT_SESSION_EXPIRED_CLOSE = 'failure_result_session_expired_close';
  export const FAILURE_RESULT_SAVED_CARDS_TRY_AGAIN = 'failure_result_saved_cards_try_again';

  export type Context = {
    value: string;
  };
}

@Injectable()
export class ModalStateService {
  public checkoutFormState: string = CheckoutFormState.ACTIVE;

  public modalState: string = ModalState.HIDDEN;

  public isFormValid = false;

  public isModalVisible = true;

  public paymentNote = '';

  public paymentNoteTitle: string = undefined;

  public overlayState = 'hidden';

  public isRouterAnimationActive = false;

  public hasCustomDetails = false;

  public paymentResultSuccessDetails: string;

  private checkoutFormStateContext: Subject<CheckoutFormState.Context> = new Subject<CheckoutFormState.Context>();

  private modalStateContext: Subject<string> = new Subject<string>();

  setCheckoutFormState = (value: string): void => {
    this.checkoutFormState = value;
    this.checkoutFormStateContext.next({ value });
  };

  subscribeForCheckoutFormStateChanges = (listener: (context: CheckoutFormState.Context) => void): void => {
    this.checkoutFormStateContext.asObservable().subscribe(listener);
  };

  subscribeForModalStateContextChanges = (callback: (state: string) => void): void => {
    this.modalStateContext.asObservable().subscribe(callback);
  };

  setModalState = (modalState: string): void => {
    this.modalState = modalState;
    this.modalStateContext.next();
  };

  isActiveState = (): boolean =>
    this.checkoutFormState === CheckoutFormState.ACTIVE;

  isPending = (): boolean =>
    this.modalState === ModalState.PENDING;

  isDisabled = (): boolean =>
    this.modalState === ModalState.DISABLED;

  setRouterAnimationEnded = (): void => {
    this.isRouterAnimationActive = false;
  };

  setRouterAnimationStarted = (): void => {
    if (navigator.appVersion.indexOf('MSIE 9.') === -1) {
      this.isRouterAnimationActive = true;
    }
  };

  isHidden = (): boolean =>
    this.modalState === ModalState.HIDDEN;

  closeModal = (): void => {
    this.setModalState(ModalState.HIDDEN);
    this.overlayState = 'hidden';
  };

  isMobile = (): boolean =>
    /Mobi/i.test(navigator.userAgent);
}

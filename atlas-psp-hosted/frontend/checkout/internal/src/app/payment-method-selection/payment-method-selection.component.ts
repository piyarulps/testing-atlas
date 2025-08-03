import { ModalStateService } from 'internal/src/app/shared/services/modal-state.service';
import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { PaymentMethod } from 'internal/src/app/shared/models/payment-method';
import { PaymentMethodNavigationService } from 'internal/src/app/routing/services/payment-method-navigation.service';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { Component, ElementRef, HostListener } from '@angular/core';
import { Style, StyleHelper } from 'hosted-utils';

@Component({
  selector: 'payment-method-selection',
  templateUrl: './payment-method-selection.component.html',
  styleUrls: ['./payment-method-selection.component.scss'],
})
export class PaymentMethodSelectionComponent {
  paymentMethods: PaymentMethod[] = [];

  constructor(
    private navigationService: NavigationService,
    private paymentMethodNavigationService: PaymentMethodNavigationService,
    private elementRef: ElementRef,
    public setupConfigProvider: SetupConfigProvider,
    private modalStateService: ModalStateService,
  ) {
    this.setupConfigProvider.subscribeForConfigurationReceived(() => {
      if (this.setupConfigProvider.paymentMethodsConfig.length === 1) {
        this.navigationService.currentPaymentMethodComponent = this.setupConfigProvider
          .paymentMethodsConfig[0].paymentMethod;
        this.paymentMethodNavigationService.navigatePaymentMethod(
          this.setupConfigProvider.paymentMethodsConfig[0].paymentMethod,
        );
      } else {
        this.paymentMethods = this.setupConfigProvider.paymentMethodsConfig;
        this.applyPaymentMethodStyles();
        this.selectPaymentMethod(this.setupConfigProvider.preferredPaymentMethod);
      }
    });
  }

  @HostListener('keydown.arrowright')
  public onArrowRight(): void {
    const paymentMethodIndex: number = this.findPaymentMethodIndex();
    this.elementRef.nativeElement.ownerDocument.activeElement.setAttribute('tabindex', '-1');
    const nextIndex = paymentMethodIndex === this.paymentMethods.length - 1 ? 0 : paymentMethodIndex + 1;
    const element = this.findPaymentMethodHtmlElement(nextIndex);
    element.setAttribute('tabindex', '3');
    element.focus();
  }

  @HostListener('keydown.arrowleft')
  public onArrowLeft(): void {
    const paymentMethodIndex: number = this.findPaymentMethodIndex();
    this.elementRef.nativeElement.ownerDocument.activeElement.setAttribute('tabindex', '-1');
    const nextIndex = paymentMethodIndex === 0 ? this.paymentMethods.length - 1 : paymentMethodIndex - 1;
    const element = this.findPaymentMethodHtmlElement(nextIndex);
    element.setAttribute('tabindex', '3');
    element.focus();
  }

  public redirectToPaymentMethod(paymentMethodIndex: number): void {
    if (!this.isCheckoutComponentTransition()) {
      this.moveInkBar(paymentMethodIndex);
      this.switchTabIndexToActivePaymentMethod(paymentMethodIndex);
      this.navigationService.currentPaymentMethodComponent = this.paymentMethods[paymentMethodIndex].paymentMethod;
      this.paymentMethodNavigationService.navigatePaymentMethod(this.paymentMethods[paymentMethodIndex].paymentMethod);
    }
  }

  public isCheckoutComponentTransition(): boolean {
    return this.modalStateService.isPending() || this.modalStateService.isRouterAnimationActive;
  }

  private selectPaymentMethod(preferredPaymentMethod: string): void {
    const paymentMethodIndex: number = this.paymentMethods
      .map((method: PaymentMethod) =>
        method.paymentMethod)
      .indexOf(preferredPaymentMethod);
    if (paymentMethodIndex > -1) {
      this.redirectToPaymentMethod(paymentMethodIndex);
    } else {
      this.redirectToPaymentMethod(0);
    }
  }

  private applyPaymentMethodStyles(): void {
    const elementWidth: number = 100 / this.paymentMethods.length;
    const style: Style = {};
    for (const paymentMethod of this.paymentMethods) {
      style[`.${paymentMethod.paymentMethod}`] = {
        width: `${elementWidth}%`,
        padding: 0,
        border: 'none',
        background: 'none',
      };
    }
    style['#ink-bar'] = {
      width: `${elementWidth}%`,
      left: '0%',
    };
    StyleHelper.applyStyle(style);
  }

  private moveInkBar(paymentMethodIndex: number): void {
    let leftPosition: number = paymentMethodIndex * 100;
    leftPosition /= this.paymentMethods.length;
    document.getElementById('ink-bar').style.left = `${leftPosition}%`;
  }

  private switchTabIndexToActivePaymentMethod(paymentMethodIndex: number): void {
    let newElement = this.findPaymentMethodHtmlElement(paymentMethodIndex);
    const oldPaymentMethod = this.navigationService.currentPaymentMethodComponent;
    if (!newElement) { // used when initializing checkout
      const observer = new MutationObserver(() => {
        newElement = this.findPaymentMethodHtmlElement(paymentMethodIndex);
        if (newElement) {
          newElement.setAttribute('tabindex', '3');
          newElement.setAttribute('aria-pressed', 'true');
          observer.disconnect();
        }
      });
      observer.observe(document, {
        attributes: false,
        childList: true,
        characterData: false,
        subtree: true,
      });
    } else if (newElement && this.paymentMethods[paymentMethodIndex].paymentMethod !== oldPaymentMethod) {
      const oldElement = this.elementRef.nativeElement.querySelector(`.payment-tab.${oldPaymentMethod}`);
      oldElement.setAttribute('tabindex', '-1');
      oldElement.setAttribute('aria-pressed', 'false');
      newElement.setAttribute('tabindex', '3');
      newElement.setAttribute('aria-pressed', 'true');
    }
  }

  private findPaymentMethodIndex(): number {
    return this.paymentMethods
      .map((method: PaymentMethod) =>
        method.paymentMethod)
      .indexOf(this.elementRef.nativeElement.ownerDocument.activeElement.classList[1]);
  }

  private findPaymentMethodHtmlElement(index: number): HTMLElement {
    return this.elementRef.nativeElement.querySelector(`.payment-tab.${this.paymentMethods[index].paymentMethod}`);
  }
}

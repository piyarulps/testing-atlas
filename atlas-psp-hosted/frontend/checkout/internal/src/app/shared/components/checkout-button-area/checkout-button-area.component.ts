import { ClickProcessingService } from 'internal/src/app/shared/services/click-processing.service';
import { ModalStateService } from 'internal/src/app/shared/services/modal-state.service';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { Translation } from 'internal/src/app/shared/translations';
import {
  Component, ElementRef, EventEmitter, HostListener, Input, Output,
} from '@angular/core';

@Component({
  selector: 'checkout-button-area',
  templateUrl: './checkout-button-area.component.html',
  styleUrls: ['./checkout-button-area.component.scss'],
})
export class CheckoutButtonAreaComponent {
  @Input() buttonId: string;

  @Input() paymentButtonLabel: string;

  @Input() isAmountVisible = true;

  @Input() customButton = false;

  @Output() clicked: EventEmitter<Event> = new EventEmitter<Event>();

  translation: Translation;

  constructor(
    private clickProcessingService: ClickProcessingService,
    private elementRef: ElementRef,
    public modalStateService: ModalStateService,
    public setupConfigProvider: SetupConfigProvider,
  ) {
    this.subscribeForCheckoutFormStateChanges();
    this.translation = this.setupConfigProvider.translation;
  }

  @HostListener('document:keydown.enter', ['$event'])
  public onEnter(event: KeyboardEvent): void {
    const button = this.elementRef.nativeElement.ownerDocument.querySelector(`#${this.buttonId}`);
    if (event.target instanceof HTMLInputElement && button) {
      button.click();
    }
  }

  processClick = (e: Event): void => {
    if (this.clicked.observers.length === 0) {
      this.clickProcessingService.processClick();
      return;
    }
    this.clicked.emit(e);
  };

  private subscribeForCheckoutFormStateChanges = (): void => {
    this.modalStateService.subscribeForCheckoutFormStateChanges(() => {
      this.removeCheckoutButtonFocus();
    });
  };

  private removeCheckoutButtonFocus = (): void => {
    document.querySelector('button').blur();
  };
}

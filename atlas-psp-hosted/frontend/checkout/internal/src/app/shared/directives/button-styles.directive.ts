import { ModalStateService } from 'internal/src/app/shared/services/modal-state.service';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { Directive, ElementRef, OnInit } from '@angular/core';

@Directive({
  selector: '[button-style]',
})
export class ButtonStyleDirective implements OnInit {
  private pendingColor = '#FFFFFF';

  private disabledColor = '#d6d6d6';

  constructor(
    private el: ElementRef,
    private setupConfigProvider: SetupConfigProvider,
    private modalStateService: ModalStateService,
  ) {}

  ngOnInit(): void {
    this.initStyles();
    this.modalStateService.subscribeForModalStateContextChanges(() => {
      this.initStyles();
    });
  }

  private initStyles(): void {
    this.el.nativeElement.style.backgroundColor = this.getBackgroundColor();
    this.el.nativeElement.style.borderColor = this.getBorderColor();
    this.el.nativeElement.style.color = this.getFontColor();
  }

  private getBackgroundColor(): string {
    if (this.modalStateService.isDisabled()) {
      return this.disabledColor;
    }
    return this.modalStateService.isPending() ? this.pendingColor : this.setupConfigProvider.buttonColor;
  }

  private getBorderColor(): string {
    return this.setupConfigProvider.buttonColor;
  }

  private getFontColor(): string {
    return this.modalStateService.isPending() ? this.setupConfigProvider.buttonColor : this.pendingColor;
  }
}

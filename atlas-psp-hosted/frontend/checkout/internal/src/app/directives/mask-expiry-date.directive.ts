import { createTextMaskInputElement } from 'text-mask-core/dist/textMaskCore';
import { NgControl } from '@angular/forms';
import { Directive, ElementRef, HostListener } from '@angular/core';
import { FormatterFactory, InputField } from 'hosted-utils';

const DATE_MASK = [/\d/, /\d/, ' ', '/', ' ', /\d/, /\d/];
const EXPIRY_DATE_CHROME_SAFARI_PATTERN = /^\d{1,2}\/\d{4}$/;
const EXPIRY_DATE_FIREFOX_PATTERN = /^\d{4}-\d{2}$/;

@Directive({
  selector: '[mask-expiry-date]',
})
export class MaskExpiryDateDirective {
  private textMaskInputElement: any;

  private inputElement: HTMLInputElement;

  constructor(private control: NgControl, element: ElementRef) {
    this.inputElement = element.nativeElement;
    this.textMaskInputElement = createTextMaskInputElement({
      mask: DATE_MASK,
      guide: false,
      pipe: this.pipeDate(),
      inputElement: this.inputElement,
    });
  }

  @HostListener('input', ['$event']) onInput(event: KeyboardEvent): void {
    let { value } = event.target as any;
    if (InputField.isAutofill(event)) {
      value = this.formatCardExpiry(value);
    }
    this.textMaskInputElement.update(value);
    if (this.inputElement.value !== value) {
      this.control.control.setValue(this.inputElement.value);
    }
  }

  private pipeDate = (): Function =>
    (conformedValue: any): any =>
      FormatterFactory.newExpiryDate().format(conformedValue, undefined);

  private formatCardExpiry = (value: string): string => {
    if (EXPIRY_DATE_CHROME_SAFARI_PATTERN.test(value)) {
      return value.replace(/\/\d{2}/, '');
    }
    if (EXPIRY_DATE_FIREFOX_PATTERN.test(value)) {
      const month = value.replace(/\d{4}-/, '');
      const year = value.replace(/-\d{2}/, '').replace(/\d{2}/, '');
      return month + year;
    }
    return value;
  };
}

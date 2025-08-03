import {
  Attribute, ChangeDetectorRef, Directive, ElementRef, HostListener,
} from '@angular/core';
import { FormatterFactory, InputField, Result } from 'hosted-utils';

const NUMBER_INPUT_TYPE = 'tel';
const SPECIAL_KEYS: string[] = ['Tab', 'Backspace', 'Delete'];
const CONTROL_KEY: string[] = ['Control', 'Meta'];

@Directive({
  selector: '[checkout-input-validation]',
})
export class CheckoutInputValidationDirective {
  private inputElement: HTMLInputElement;

  private isSpecialKeyPressed: boolean;

  private isControlKeyPressed: boolean;

  constructor(
    private element: ElementRef,
    private changeRef: ChangeDetectorRef,
    @Attribute('maxlength') private maxLength: number,
    @Attribute('minlength') private minLength: number,
    @Attribute('type') private type: string,
  ) {
    this.inputElement = this.element.nativeElement;
  }

  ngAfterViewInit(): void {
    this.validateInputField();
    this.changeRef.detectChanges();
  }

  @HostListener('keypress', ['$event']) onKeyPress(event: KeyboardEvent): void {
    if (this.isInputNumberType()) {
      this.handleKeypressEvent(event);
    }
  }

  @HostListener('keydown', ['$event']) onKeyDown(event: KeyboardEvent): void {
    if (this.handleControlKeyPressed(event)) {
      this.isControlKeyPressed = true;
    }
    if (this.handleSpecialKeyPressed(event)) {
      this.isSpecialKeyPressed = true;
    }
    if (this.isInputNumberType() && /^[\D]$/.test(event.key) && !this.isControlKeyPressed) {
      InputField.preventDefault(event);
    }
  }

  @HostListener('keyup', ['$event']) onKeyUp(event: KeyboardEvent): void {
    if (this.handleControlKeyPressed(event)) {
      this.isControlKeyPressed = false;
    }
    if (this.handleSpecialKeyPressed(event)) {
      this.isSpecialKeyPressed = false;
    }
  }

  @HostListener('input', ['$event']) onInput(event: KeyboardEvent): void {
    if (
      this.isInputNumberType()
      && !this.isControlKeyPressed
      && (event as any).data
      && /^[\D]$/.test((event as any).data)
    ) {
      if (document.queryCommandSupported('undo')) {
        document.execCommand('undo');
      } else {
        this.inputElement.value = this.inputElement.value.replace(/\D/g, '');
        this.triggerInputEvent();
      }
    }
    this.inputElement.classList.add('ng-dirty');
    this.validateInputField();
  }

  @HostListener('paste', ['$event']) onPaste(event: UIEvent): void {
    if (this.isInputNumberType()) {
      this.inputElement.classList.add('ng-dirty');
      this.handlePasteEvent(event);
      this.validateInputField();
    }
  }

  @HostListener('drop', ['$event']) onDrop(event: any): void {
    if (this.isInputNumberType()) {
      this.handleDropEvent(event);
    }
  }

  private handleKeypressEvent = (event: any): void => {
    if ((!this.isControlKeyPressed || this.isSpecialKeyPressed) && /^[\D]$/.test(event.key)) {
      InputField.preventDefault(event);
    }
  };

  private handlePasteEvent = (event: UIEvent): void => {
    const addition: string = InputField.getClip(event).replace(/\D/g, '');
    if (addition.length) {
      this.inputElement.classList.remove('empty');
    }
    this.insertTextFromEvent(addition, event);
  };

  private handleSpecialKeyPressed = (event: KeyboardEvent): boolean =>
    SPECIAL_KEYS.indexOf(event.key) > -1;

  private handleControlKeyPressed = (event: KeyboardEvent): boolean =>
    CONTROL_KEY.indexOf(event.key) > -1;

  private handleDropEvent = (event: DragEvent): void => {
    this.inputElement.focus();
    const addition: string = event.dataTransfer.getData('Text').replace(/\D/g, '');
    this.insertTextFromEvent(addition, event);
  };

  private insertTextFromEvent = (addition: string, event: UIEvent | DragEvent): void => {
    InputField.preventDefault(event);
    if (addition) {
      const element: HTMLInputElement = this.inputElement;
      const selection: InputField.Range = InputField.getSelectionRange(element);
      const result: Result = FormatterFactory.newGeneral().add(
        element.value,
        addition,
        selection.begin,
        selection.end,
        element.maxLength,
      );
      InputField.setValue(element, result.value, result.offset);
      this.triggerInputEvent();
    }
  };

  private triggerInputEvent = (): void => {
    const inputEvent: Event = document.createEvent('HTMLEvents');
    inputEvent.initEvent('input', true, true);
    this.inputElement.dispatchEvent(inputEvent);
  };

  private validateInputField = (): void => {
    const fieldLength: number = this.inputElement.value.length;
    if (fieldLength >= this.minLength && fieldLength <= this.maxLength) {
      this.inputElement.classList.remove('ng-invalid');
      this.inputElement.classList.add('ng-valid');
      this.inputElement.removeAttribute('aria-describedby');
    } else {
      this.inputElement.classList.remove('ng-valid');
      this.inputElement.classList.add('ng-invalid');
      this.inputElement.setAttribute('aria-describedby', 'form-input-error');
    }
  };

  private isInputNumberType = (): boolean =>
    this.type === NUMBER_INPUT_TYPE;
}

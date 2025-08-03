import { By } from '@angular/platform-browser';
import { CheckoutInputValidationDirective } from 'internal/src/app/directives/validation-input.directive';
import { Component, DebugElement } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

@Component({
  template: '<input id="test-input" checkout-input-validation/>',
})
class NumericInputTestComponent {}

describe('[UNIT TEST] NumericInputTestComponent.', () => {
  let fixture: ComponentFixture<NumericInputTestComponent>;
  let inputElement: DebugElement;

  beforeEach(() => {
    fixture = TestBed.configureTestingModule({
      declarations: [CheckoutInputValidationDirective, NumericInputTestComponent],
    }).createComponent(NumericInputTestComponent);

    fixture.detectChanges();

    inputElement = fixture.debugElement.query(By.directive(CheckoutInputValidationDirective));
  });

  it('should subscribe for keypress, drop, paste and input events', () => {
    const expectedListeners: string[] = ['keypress', 'drop', 'paste', 'input', 'keydown', 'keyup'];
    for (const listener of inputElement.listeners) {
      expect(expectedListeners).toContain(listener.name);
    }
  });
});

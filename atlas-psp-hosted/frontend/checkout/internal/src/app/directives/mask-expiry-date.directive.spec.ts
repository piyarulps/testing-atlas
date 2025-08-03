import { By } from '@angular/platform-browser';
import { MaskExpiryDateDirective } from 'internal/src/app/directives/mask-expiry-date.directive';
import { NgControl } from '@angular/forms';
import { Component, DebugElement } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

@Component({
  template: '<input id="test-input" mask-expiry-date/>',
})
class MaskExpiryDateTestComponent {}

describe('[UNIT TEST] Mask expiry date directive.', () => {
  let fixture: ComponentFixture<MaskExpiryDateTestComponent>;
  let inputElement: DebugElement;
  const ngControlSpy = jasmine.createSpyObj('NgControl', ['setValue']);

  beforeEach(() => {
    fixture = TestBed.configureTestingModule({
      providers: [{ provide: NgControl, useValue: ngControlSpy }],
      declarations: [MaskExpiryDateDirective, MaskExpiryDateTestComponent],
    }).createComponent(MaskExpiryDateTestComponent);

    fixture.detectChanges();

    inputElement = fixture.debugElement.query(By.directive(MaskExpiryDateDirective));
  });

  it('should subscribe for input events', () => {
    expect(inputElement.listeners.length).toBe(1);
    expect(inputElement.listeners[0].name).toBe('input');
  });
});

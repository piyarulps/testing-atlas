import { ButtonStyleDirective } from 'internal/src/app/shared/directives/button-styles.directive';
import { By } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { ModalStateService } from 'internal/src/app/shared/services/modal-state.service';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, DebugElement } from '@angular/core';

@Component({
  selector: 'host-component',
  template: '<button button-style>TEST</button>',
})
class TestHostComponent {}

describe('[UNIT TEST] ButtonStyleDirective.', () => {
  let modalStateService: jasmine.SpyObj<ModalStateService>;
  let setupConfigProvider: jasmine.SpyObj<SetupConfigProvider>;
  const defaultButtonColor = 'rgb(2, 225, 0)';
  const pendingColor = 'rgb(255, 255, 255)';
  const disabledColor = 'rgb(214, 214, 214)';

  beforeEach(async(() => {
    modalStateService = jasmine.createSpyObj('ModalStateService', [
      'isPending',
      'isDisabled',
      'setModalState',
      'subscribeForCheckoutFormStateChanges',
      'subscribeForModalStateContextChanges',
    ]);
    setupConfigProvider = jasmine.createSpyObj('SetupConfigProvider', ['getBillingAddress']);
    setupConfigProvider.buttonColor = defaultButtonColor;

    TestBed.configureTestingModule({
      declarations: [ButtonStyleDirective, TestHostComponent],
      imports: [CommonModule],
      providers: [
        { provide: SetupConfigProvider, useValue: setupConfigProvider },
        { provide: ModalStateService, useValue: modalStateService },
      ],
    }).compileComponents();
  }));

  it('Should create directive with default styles', () => {
    const inputEl: DebugElement = createDebugElement();

    expect(inputEl).toBeDefined();
    expect(inputEl.nativeElement.style.backgroundColor).toBe(setupConfigProvider.buttonColor);
    expect(inputEl.nativeElement.style.borderColor).toBe(setupConfigProvider.buttonColor);
    expect(inputEl.nativeElement.style.color).toBe(pendingColor);
    expect(modalStateService.subscribeForModalStateContextChanges).toHaveBeenCalled();
  });

  it('Should update to pending styles', () => {
    modalStateService.isPending.and.returnValue(true);
    const inputEl: DebugElement = createDebugElement();

    expect(inputEl.nativeElement.style.backgroundColor).toBe(pendingColor);
    expect(inputEl.nativeElement.style.borderColor).toBe(setupConfigProvider.buttonColor);
    expect(inputEl.nativeElement.style.color).toBe(setupConfigProvider.buttonColor);
  });

  it('Should update to disabled styles', () => {
    modalStateService.isDisabled.and.returnValue(true);
    const inputEl: DebugElement = createDebugElement();

    expect(inputEl.nativeElement.style.backgroundColor).toBe(disabledColor);
    expect(inputEl.nativeElement.style.borderColor).toBe(setupConfigProvider.buttonColor);
    expect(inputEl.nativeElement.style.color).toBe(pendingColor);
  });

  function createDebugElement(): DebugElement {
    const fixture: ComponentFixture<TestHostComponent> = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();
    return fixture.debugElement.query(By.css('button'));
  }
});

import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { TestBed } from '@angular/core/testing';
import { ValidationService } from 'internal/src/app/direct-debit/validation.service';

describe('[UNIT TEST] ValidationService.', () => {
  const NG_VALID = 'ng-valid';
  const NG_INVALID = 'ng-invalid';
  const NG_DIRTY = 'ng-dirty';
  const STREET = 'street';
  const TRANSIT_NUMBER = 'transit-number';

  let validationService: ValidationService;
  let promise: any;
  let firstField: HTMLElement;

  let navigationServiceNavigateSpy: jasmine.Spy;

  beforeEach(() => {
    const navigationService: jasmine.SpyObj<any> = jasmine.createSpyObj('NavigationService', ['navigate']);
    navigationServiceNavigateSpy = navigationService.navigate;
    promise = jasmine.createSpyObj('Promise', ['then']);
    navigationServiceNavigateSpy.and.returnValue(promise);
    firstField = createElement(TRANSIT_NUMBER);

    TestBed.configureTestingModule({
      providers: [ValidationService, { provide: NavigationService, useValue: navigationService }],
    }).compileComponents();

    validationService = TestBed.get(ValidationService);
  });

  it('should set invalid eft fields and not navigate to billing address screen', () => {
    validationService.handleInvalidFieldsStateChange([TRANSIT_NUMBER]);

    expect(navigationServiceNavigateSpy).not.toHaveBeenCalled();
    expect(firstField.classList.contains(NG_VALID)).toBeFalsy();
    expect(firstField.classList.contains(NG_INVALID)).toBeTruthy();
    expect(firstField.classList.contains(NG_DIRTY)).toBeTruthy();
  });

  it('should navigate to billing address screen and set of invalid fields', (done: DoneFn) => {
    const secondField: HTMLElement = createElement(STREET);

    promise.then.and.callFake((resolve: any) => {
      resolve(true);
      expect(firstField.classList.contains(NG_VALID)).toBeFalsy();
      expect(firstField.classList.contains(NG_INVALID)).toBeTruthy();
      expect(firstField.classList.contains(NG_DIRTY)).toBeTruthy();

      expect(secondField.classList.contains(NG_VALID)).toBeFalsy();
      expect(secondField.classList.contains(NG_INVALID)).toBeTruthy();
      expect(secondField.classList.contains(NG_DIRTY)).toBeTruthy();

      expect(navigationServiceNavigateSpy).toHaveBeenCalledWith('directdebit');
      done();
    });

    validationService.handleInvalidFieldsStateChange([TRANSIT_NUMBER, STREET]);
  });

  function createElement(id: string): HTMLElement {
    const element: HTMLElement = document.createElement('div');
    element.setAttribute('id', id);
    element.classList.add(NG_VALID);
    document.body.appendChild(element);
    return document.getElementById(id);
  }
});

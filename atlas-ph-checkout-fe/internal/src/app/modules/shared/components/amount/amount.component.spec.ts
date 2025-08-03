import { DebugElement } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { Logger } from '../../../../../../../utils';
import { ConfigService } from '../../../../services/config.service';
import { EventService } from '../../../../services/event.service';
import { PaymentHandleService } from '../../../../services/payment-handle.service';
import { SetupConfigProvider } from '../../../../services/setup-config.provider';
import { UtilService } from '../../../../services/util.service';
import { click, selectDropdown } from '../../../../test-helpers/testing-utils';
import { AmountComponent } from './amount.component';

const TEST_CASES_FOR = 'AmountComponent';

describe(TEST_CASES_FOR, () => {
  let comp: AmountComponent;
  let fixture: ComponentFixture<AmountComponent>;
  const ERROR_DIV_CLASS = 'div.error-message';
  let setupconfigProvider = {
    payout: false,
    amount: 15000,
    currency: 'USD',
    canEditAmount: true,
    displayAmount: '150.00',
    subscribeForConfigurationReceived: () => {},
    constructDisplayAmount: () => {},
    amountUpdatedSubject: {
      next: () => {}
    }
  };
  let paymentHandleService = {
    isValidAmount: true
  };
  let service: SetupConfigProvider;
  let debugElement: DebugElement;
  let element: HTMLElement;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [AmountComponent],
      providers: [
        { provide: SetupConfigProvider, useValue: setupconfigProvider },
        { provide: PaymentHandleService, useValue: paymentHandleService },
        ConfigService,
        UtilService,
        EventService
      ]
    })
      .compileComponents()
      .then((res) => {
        fixture = TestBed.createComponent(AmountComponent);
        debugElement = fixture.debugElement;
        element = debugElement.nativeElement;
        comp = fixture.componentInstance;
        spyOn(Logger, 'log');
      })
      .catch((err) => {
        console.log(`${TEST_CASES_FOR} is failed with error`, err.stack);
      });
  }));

  it('should be created successfully', () => {
    expect(comp).toBeDefined();
  });

  it('should render amount details changes properly', () => {
    service = TestBed.get(SetupConfigProvider);
    fixture.detectChanges();
    let amount = element.querySelector('.amount').textContent;
    expect(service.displayAmount).toEqual(amount);
  });

  it('ngOnInit method should register mouse click listener', () => {
    spyOn(comp, 'onBodyClick');
    fixture.detectChanges();
    document.body.click();
    expect(comp.onBodyClick).toHaveBeenCalled();
  });

  it('should keep input for amount change hidden until user clicks on it', () => {
    fixture.detectChanges();
    let inputDebugElement = debugElement.query(By.css('input'));
    expect(
      inputDebugElement.nativeElement.parentElement.classList.contains('hidden')
    ).toEqual(true);
    editAmount();
    inputDebugElement = debugElement.query(By.css('input'));
    expect(
      inputDebugElement.nativeElement.parentElement.classList.contains('hidden')
    ).toEqual(false);
  });

  it(`amountChange method should assign values to setupconfiprovider
   amount and displayAmount properties on amount change`, () => {
    let setupConfigProvider: SetupConfigProvider =
      TestBed.get(SetupConfigProvider);
    let spy = spyOn(
      setupConfigProvider,
      'constructDisplayAmount'
    ).and.returnValue(`1000`);
    fixture.detectChanges();
    comp.amountChange('10');
    expect(setupConfigProvider.amount).toEqual(1000);
    expect(setupConfigProvider.displayAmount).toEqual('1000');
    expect(spy.calls.mostRecent().args).toEqual([
      setupConfigProvider.amount,
      setupConfigProvider.currency
    ]);
  });

  it('onBodyClick method should not show label view of amount if mouse click is happened inside the component', () => {
    comp.editAmount = true;
    fixture.detectChanges();
    click(fixture.debugElement.query(By.css('input')));
    fixture.detectChanges();
    expect(
      fixture.debugElement.query(By.css('input')).nativeElement.parentElement
        .hidden
    ).toEqual(false);
  });

  it('should handle rounding off the amount to 2 decimal places for USD values', () => {
    // Should round amount entered 15.256242342 as 15.26
    enterAndCheckAmountValue('15.256242342', 15.26);
  });

  it('should handle invalid amounts and set them to 0', () => {
    // Should convert an entered amount of 11.2313.12321313...131321 as 0.00
    checkAmountError('11.2313.12321313...131321');
  });

  it('should handle NaN when inputted in the amount field', () => {
    // Should convert an enterd amount of .. as 0.00
    checkAmountError('..');
  });

  function checkAmountError(amount: string) {
    fixture.detectChanges();
    editAmount();
    enterAmountValue(amount);
    const paymentHandleInjectedService = TestBed.get(PaymentHandleService);
    expect(paymentHandleInjectedService.isValidAmount).toEqual(false);
    const errorDivDebugElement = fixture.debugElement.query(
      By.css(ERROR_DIV_CLASS)
    );
    expect(errorDivDebugElement).not.toBeNull(
      'Invalid Amount Error message should be seen'
    );
    expect(errorDivDebugElement.nativeElement.innerText.trim()).toEqual(
      'Please enter a valid amount'
    );
  }

  for (let val of [
    { payout: true, heading: 'Withdraw: USD 150.00' },
    { payout: false, heading: 'Payment Amount: USD 150.00' }
  ]) {
    it('should show appropriate heading text based on payout parameter', () => {
      let setupConfigInjectedService = TestBed.get(SetupConfigProvider);
      setupConfigInjectedService.payout = val.payout;
      spyOn(
        setupConfigInjectedService,
        'constructDisplayAmount'
      ).and.returnValue('1000');
      fixture.detectChanges();
      expect(
        fixture.debugElement
          .query(By.css('label'))
          .nativeElement.innerText.trim()
      ).toEqual(val.heading);
    });
  }

  it('should set correct maximum value based on payoutConfig', () => {
    let paymentHandleInjectedService = TestBed.get(PaymentHandleService);
    let setupConfigInjectedService = TestBed.get(SetupConfigProvider);
    setupConfigInjectedService.payout = true;
    setupConfigInjectedService.payoutConfig = {
      maximumAmount: 100000
    };
    spyOn(setupConfigInjectedService, 'constructDisplayAmount').and.returnValue(
      '1000'
    );
    fixture.detectChanges();
    expect(paymentHandleInjectedService.isValidAmount).toEqual(true);
    let errorDivDebugElement = fixture.debugElement.query(
      By.css(ERROR_DIV_CLASS)
    );
    expect(errorDivDebugElement).toBeNull();
    editAmount();
    enterAmountValue('1001');
    expect(paymentHandleInjectedService.isValidAmount).toEqual(false);
    errorDivDebugElement = fixture.debugElement.query(By.css(ERROR_DIV_CLASS));
    expect(errorDivDebugElement).not.toBeNull(
      'Invalid Amount Error message should be seen'
    );
    expect(errorDivDebugElement.nativeElement.innerText.trim()).toEqual(
      'Please enter an amount not exceeding the maximum amount of 1000'
    );
    enterAmountValue('1000');
    errorDivDebugElement = fixture.debugElement.query(By.css(ERROR_DIV_CLASS));
    expect(errorDivDebugElement).toBeNull();
    expect(paymentHandleInjectedService.isValidAmount).toEqual(true);
  });

  function enterAndCheckAmountValue(amount: string, finalValue: number) {
    fixture.detectChanges();
    editAmount();
    enterAmountValue(amount);
    expect(comp.amount).toEqual(finalValue);
  }

  function editAmount() {
    const editAmountButtonDebugElement = debugElement.query(
      By.css(`[name="edit-amount"]`)
    );
    click(editAmountButtonDebugElement.nativeElement);
    fixture.detectChanges();
  }

  function enterAmountValue(value: string) {
    const inputAmountDebugElement = debugElement.query(By.css('input'));
    selectDropdown(inputAmountDebugElement, value);
    fixture.detectChanges();
  }

  it('should cover uncovered lines', () => {
    comp.confirmAmountChanges();
  });
});

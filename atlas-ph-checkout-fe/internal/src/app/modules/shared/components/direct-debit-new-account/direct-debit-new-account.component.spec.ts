import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import {
  Component,
  EventEmitter,
  forwardRef,
  Input,
  Output
} from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import {
  ControlValueAccessor,
  FormsModule,
  NG_VALUE_ACCESSOR,
  ReactiveFormsModule
} from '@angular/forms';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { of, throwError } from 'rxjs';
import { EventService } from '../../../../services/event.service';
import { SetupConfigProvider } from '../../../../services/setup-config.provider';
import { DIRECT_DEBIT_FIELDS } from '../../../../utils/direct-debit.utils';
import { CommunicationProvider } from './../../../../services/communication.provider';
import { ConfigService } from './../../../../services/config.service';
import { PaymentFailureService } from './../../../../services/payment-failure.service';
import { PaymentHandleService } from './../../../../services/payment-handle.service';
import { RedirectionHandlerService } from './../../../../services/redirection-handler.service';
import { UtilService } from './../../../../services/util.service';
import { click, enterInput } from './../../../../test-helpers/testing-utils';
import { DirectDebitNewAccountComponent } from './direct-debit-new-account.component';

let comp: DirectDebitNewAccountComponent;
let fixture: ComponentFixture<DirectDebitNewAccountComponent>;

@Component({ selector: 'app-address-container', template: '' })
class AddressContainerStubComponent {
  @Input() considerMerchantConfig: boolean;
  @Output() select: EventEmitter<any> = new EventEmitter();
}

@Component({
  selector: 'app-expiry-date',
  template: '',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ExpiryDateComponentStub),
      multi: true
    }
  ]
})
class ExpiryDateComponentStub implements ControlValueAccessor {
  value: string;
  registerOnChange(fn: (val: any) => void) {}
  registerOnTouched(fn: (val: any) => void) {}
  writeValue(val: string) {
    this.value = val;
  }
}

describe('Direct Debit New Account Component', () => {
  const PAYMENT_HANDLE = {
    id: 'ph_TGFVRedfghy875redfghnED',
    amount: '100',
    currency: 'USD',
    customerIp: '172.0.0.1',
    action: 'NONE',
    status: 'PAYABLE',
    timeToLiveSeconds: '899',
    paymentHandleToken: 'xfddsfshkhkhwqeq324',
    customer: {
      firstName: 'John',
      lastName: 'Smith',
      dateOfBirth: {
        year: 1981,
        month: 10,
        day: 24
      },
      email: 'john.smith@email.com'
    },
    billingAddress: {
      nickName: 'Home',
      street: '100 Queen',
      street2: 'Unit 200',
      city: 'Toronto',
      zip: 'M5H 2N2',
      country: 'CA',
      state: 'ON'
    },
    paymentType: 'ACH',
    savePaymentInstrument: 'false',
    type: 'SINGLE_USE',
    ach: {
      lastDigits: '1111',
      accountHolderName: 'XYZ Company',
      payMethod: 'WEB',
      accountType: 'CHECKING',
      routingNumber: '211589828'
    },
    returnLinks: [
      {
        rel: 'on_completed',
        href: 'https://usgaminggamblig/payment/return/succuss',
        method: 'GET'
      },
      {
        rel: 'payment_redirect',
        href: 'https://pay.qa.netbanx.com/emulator/test_acs',
        method: 'GET'
      }
    ]
  };

  let setupConfig = {
    payout: false,
    directDebitType: 'ACH',
    displayButtonAmount: '12.20 $'
  };
  let router = {
    navigate: () => {}
  };
  let paymentFailureService = {
    heading: '',
    message: ''
  };

  let translateStub = {
    use: () => {}
  };

  let paymentHandleService = {
    isValidAmount: true,
    setBillingAddress: () => {},
    createPaymentHandle: () => {},
    createSavedPaymentHandle: () => {}
  };
  let communication: CommunicationProvider;
  let redirectionHandlerService: RedirectionHandlerService;

  let createPaymentHandleSpy: jasmine.Spy;
  let createSavedPaymentHandleSpy: jasmine.Spy;
  let sendPaymentHandlePayableSpy: jasmine.Spy;
  let handleRedirectFlowSpy: jasmine.Spy;
  let navigateSpy: jasmine.Spy;

  const SAMPLE_ACCOUNT = '1013412471243';

  beforeEach(async(() => {
    createPaymentHandleSpy = spyOn(
      paymentHandleService,
      'createPaymentHandle'
    ).and.stub();
    createSavedPaymentHandleSpy = spyOn(
      paymentHandleService,
      'createSavedPaymentHandle'
    ).and.stub();

    communication = jasmine.createSpyObj('CommunicationProvider', [
      'sendPaymentHandlePayable'
    ]);
    sendPaymentHandlePayableSpy =
      communication.sendPaymentHandlePayable as jasmine.Spy;
    sendPaymentHandlePayableSpy.and.stub();

    redirectionHandlerService = jasmine.createSpyObj(
      'RedirectionHandlerService',
      ['handleRedirectFlow']
    );
    handleRedirectFlowSpy =
      redirectionHandlerService.handleRedirectFlow as jasmine.Spy;
    handleRedirectFlowSpy.and.stub();

    navigateSpy = spyOn(router, 'navigate');

    TestBed.configureTestingModule({
      imports: [CommonModule, ReactiveFormsModule, FormsModule],
      declarations: [
        DirectDebitNewAccountComponent,
        AddressContainerStubComponent,
        ExpiryDateComponentStub
      ],
      providers: [
        { provide: PaymentHandleService, useValue: paymentHandleService },
        { provide: SetupConfigProvider, useValue: setupConfig },
        UtilService,
        EventService,
        ConfigService,
        { provide: CommunicationProvider, useValue: communication },
        {
          provide: RedirectionHandlerService,
          useValue: redirectionHandlerService
        },
        { provide: Router, useValue: router },
        { provide: PaymentFailureService, useValue: paymentFailureService },
        { provide: TranslateService, useValue: translateStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DirectDebitNewAccountComponent);
    comp = fixture.componentInstance;
    comp.ngOnInit();
  });

  it('should instantiate the Component', () => {
    expect(comp).toBeDefined();
  });

  it('should check all fields of ACH being added to form', () => {
    const directDebitFields = DIRECT_DEBIT_FIELDS['ACH'];
    directDebitFields.forEach((field) => {
      expect(comp.accountForm.get(field)).toBeDefined();
    });
  });

  it('should only accept numbers as input in Account Number', () => {
    fixture.detectChanges();
    enterAccountNumber('Random Account Number');
    const accountNoDebugElement = fixture.debugElement.queryAll(
      By.css('.field-error-msg')
    )[0];
    expect(accountNoDebugElement.nativeElement.innerText).toEqual(
      'Please enter a valid account number'
    );
  });

  it('should have a check to see all the ACH fields are required', () => {
    fixture.detectChanges();
    enterAccountNumber('');
    let accountErrorMessageDebugElement = fixture.debugElement.queryAll(
      By.css('.field-error-msg')
    )[0];
    expect(
      accountErrorMessageDebugElement.nativeElement.textContent.trim()
    ).toEqual('Please enter a valid account number');
    enterAccountNumber(SAMPLE_ACCOUNT);
    enterAccountHolderName('');
    let fieldsErrorMessageDebugElement = fixture.debugElement.queryAll(
      By.css('.field-error-msg')
    )[0];
    expect(
      fieldsErrorMessageDebugElement.nativeElement.textContent.trim()
    ).toEqual('Please enter a valid Name');
    enterAccountHolderName('TEST CUSTOMER');
    fieldsErrorMessageDebugElement = fixture.debugElement.query(
      By.css('.field-error-msg')
    );
    expect(fieldsErrorMessageDebugElement).toBeNull();

    enterAccountType('');
    fieldsErrorMessageDebugElement = fixture.debugElement.queryAll(
      By.css('.form-field-error')
    )[0];
    expect(
      fieldsErrorMessageDebugElement.nativeElement.textContent.trim()
    ).toEqual('Please select any Account Type');
    enterAccountType('SAVINGS');
    enterRoutingNumber('');
    fieldsErrorMessageDebugElement = fixture.debugElement.queryAll(
      By.css('.form-field-error')
    )[0];
    expect(
      fieldsErrorMessageDebugElement.nativeElement.textContent.trim()
    ).toEqual('Please enter Routing Number');
    enterRoutingNumber('123456789');

    fieldsErrorMessageDebugElement = fixture.debugElement.query(
      By.css('.form-field-error')
    );
    expect(fieldsErrorMessageDebugElement).toBeNull();
  });

  it('should validate the Account Holder name for Special Characters', () => {
    fixture.detectChanges();
    enterAccountHolderName('1John $Smith');
    let accountHolderNameErrorMessageDebugElement =
      fixture.debugElement.queryAll(By.css('.field-error-msg'))[0];
    expect(
      accountHolderNameErrorMessageDebugElement.nativeElement.textContent.trim()
    ).toEqual('Please enter a valid Name');
  });

  it('should validate the max length of Account Holder Name', () => {
    fixture.detectChanges();
    enterAccountHolderName(
      'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA'
    );
    let accountHolderNameErrorMessageDebugElement =
      fixture.debugElement.queryAll(By.css('.field-error-msg'))[0];
    expect(
      accountHolderNameErrorMessageDebugElement.nativeElement.textContent.trim()
    ).toEqual('Please enter a valid Name');
  });

  it('should call payment handle when customer enters their accounts', () => {
    fixture.detectChanges();
    enterAccountNumber(SAMPLE_ACCOUNT);
    enterAccountType(
      getFormattedDate(new Date().getMonth(), new Date().getFullYear())
    );
    enterAccountHolderName('John Smith');
    enterRoutingNumber('123456789');
    createPaymentHandleSpy.and.returnValue(of(PAYMENT_HANDLE));
    clickOnPayButton();
    expect(createPaymentHandleSpy).toHaveBeenCalledTimes(1);
    expect(sendPaymentHandlePayableSpy).toHaveBeenCalledWith(
      null,
      PAYMENT_HANDLE
    );
  });

  it('should navigate to failure page when payment handle creation call fails', () => {
    fixture.detectChanges();
    enterAccountNumber(SAMPLE_ACCOUNT);
    enterAccountType('SAVINGS');
    enterAccountHolderName('John Smith');
    enterRoutingNumber('123456789');
    const serverError = new HttpErrorResponse({
      error: 'Internal Error',
      status: 400
    });
    createPaymentHandleSpy.and.returnValue(throwError(serverError));
    clickOnPayButton();
    expect(createPaymentHandleSpy).toHaveBeenCalledTimes(1);
    expect(navigateSpy).toHaveBeenCalledWith(['/desktop/failure']);
  });

  it('should diable pay button for invalid form', () => {
    fixture.detectChanges();
    enterAccountNumber(SAMPLE_ACCOUNT);
    enterAccountType('SAVINGS');
    enterAccountHolderName('John Smith');
    enterRoutingNumber('');
    const payButtonDebugElement = fixture.debugElement.query(By.css('button'));
    expect(payButtonDebugElement.nativeElement.disabled).toEqual(true);
  });

  it('should call Saved Payment Handle when customer chooses to save their account', () => {
    fixture.detectChanges();
    enterAccountNumber(SAMPLE_ACCOUNT);
    enterAccountType(
      getFormattedDate(new Date().getMonth(), new Date().getFullYear())
    );
    enterAccountHolderName('John Smith');
    enterRoutingNumber('123456789');
    toggleSaveAccount();
    createSavedPaymentHandleSpy.and.returnValue(of(PAYMENT_HANDLE));
    clickOnPayButton();
    expect(createSavedPaymentHandleSpy).toHaveBeenCalledTimes(1);
    expect(sendPaymentHandlePayableSpy).toHaveBeenCalledWith(
      null,
      PAYMENT_HANDLE
    );
  });

  it('should disable pay button when amount is not valid', () => {
    const paymentHandleInjectedService = TestBed.get(PaymentHandleService);
    paymentHandleInjectedService.isValidAmount = false;
    fixture.detectChanges();
    const payButtonDebugElement = fixture.debugElement.query(By.css('button'));
    expect(payButtonDebugElement.nativeElement.disabled).toEqual(true);
  });

  it('should show Withdraw text instead of pay in payout mode', () => {
    const setupConfigInjectedService = TestBed.get(SetupConfigProvider);
    setupConfigInjectedService.payout = true;
    fixture.detectChanges();
    const payButtonDebugElement = fixture.debugElement.query(By.css('button'));
    expect(payButtonDebugElement.nativeElement.innerText.trim()).toEqual(
      'Withdraw 12.20 $'
    );
  });

  it('save checkbox should be unchecked by default', () => {
    const setupConfigInjectedService = TestBed.get(SetupConfigProvider);
    setupConfigInjectedService.payout = false;
    fixture.detectChanges();
    expect(comp.accountForm.get('saveAccountDetails').value).toEqual(false);
  });

  function toggleSaveAccount() {
    const saveAccountDebugElement = fixture.debugElement.query(
      By.css('#checkbox1')
    );
    click(saveAccountDebugElement.nativeElement);
    fixture.detectChanges();
  }

  function enterAccountNumber(value: string) {
    const accountNoDebugElement = fixture.debugElement.queryAll(
      By.css('input')
    )[1];
    enterInput(accountNoDebugElement, value);
    comp.accountForm.get('accountNumber').markAsTouched();
    fixture.detectChanges();
  }

  function enterAccountType(value: string) {
    comp.accountForm.get('accountType').setValue(value);
    comp.accountForm.get('accountType').markAsTouched();
    fixture.detectChanges();
  }

  function enterAccountHolderName(value: string) {
    const accountHolderNameDebugElement = fixture.debugElement.queryAll(
      By.css('input')
    )[0];
    enterInput(accountHolderNameDebugElement, value);
    comp.accountForm.get('accountHolderName').markAsTouched();
    fixture.detectChanges();
  }

  function enterRoutingNumber(value: string) {
    const securityCodeDebugElement = fixture.debugElement.queryAll(
      By.css('input')
    )[2];
    enterInput(securityCodeDebugElement, value);
    comp.accountForm.get('routingNumber').markAsTouched();
    fixture.detectChanges();
  }

  function clickOnPayButton() {
    const payButtonDebugElement = fixture.debugElement.query(By.css('button'));
    click(payButtonDebugElement);
    fixture.detectChanges();
  }

  function getFormattedDate(month: number, year: number) {
    month++;
    const formattedMonth = (month < 10 ? '0' : '') + month.toString();
    const formattedYear = year.toString().substring(2, 4);
    return `${formattedMonth} / ${formattedYear}`;
  }
});

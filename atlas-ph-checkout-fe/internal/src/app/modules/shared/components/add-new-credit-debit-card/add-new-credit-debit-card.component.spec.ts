import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  EventEmitter,
  forwardRef,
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
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { of, throwError } from 'rxjs';
import { EventService } from '../../../../services/event.service';
import { PaymentMethodsService } from '../../../../services/payment-methods.service';
import { SetupConfigProvider } from '../../../../services/setup-config.provider';
import { CommunicationProvider } from './../../../../services/communication.provider';
import { ConfigService } from './../../../../services/config.service';
import { PaymentFailureService } from './../../../../services/payment-failure.service';
import { PaymentHandleService } from './../../../../services/payment-handle.service';
import { RedirectionHandlerService } from './../../../../services/redirection-handler.service';
import { UtilService } from './../../../../services/util.service';
import { click, enterInput } from './../../../../test-helpers/testing-utils';
import { AddNewCreditDebitCardComponent } from './add-new-credit-debit-card.component';

let comp: AddNewCreditDebitCardComponent;
let fixture: ComponentFixture<AddNewCreditDebitCardComponent>;

@Component({ selector: 'app-address-container', template: '' })
class AddressContainerStubComponent {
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

describe('Add New Credit Debit Card Component', () => {
  const CARDS_WITHOUT_3DS_PAYMENT_HANDLE = {
    id: 'ph_TGFVRedfghy875redfghnEDDDD',
    amount: '100',
    currency: 'CAD',
    action: 'NONE',
    status: 'PAYABLE',
    customerIp: '172.0.0.1',
    paymentHandleToken: 'xfddsfshkhkhwqeq324',
    timeToLiveSeconds: '899',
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
    paymentType: 'CARD',
    savePaymentInstrument: 'false',
    type: 'SINGLE_USE',
    card: {
      holderName: 'John Smith',
      last4Digits: '1119',
      cardExpiry: {
        month: '12',
        year: '2018'
      }
    },
    returnLinks: [
      {
        rel: 'on_completed',
        href: 'https://usgaminggamblig/payment/return/succuss',
        method: 'GET'
      }
    ]
  };

  const CARDS_WITH_3DS_PAYMENT_HANDLE = {
    id: 'ph_TGFVRedfghy875redfghnED',
    amount: '100',
    currency: 'CAD',
    customerIp: '172.0.0.1',
    action: 'REDIRECT',
    status: 'INITIATED',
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
    paymentType: 'CARD',
    savePaymentInstrument: 'false',
    type: 'SINGLE_USE',
    card: {
      holderName: 'John Smith',
      last4Digits: '0008',
      cardExpiry: {
        month: '12',
        year: '2018'
      }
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
    displayAmount: '12.20 $',
    salvageConfiguration: {
      CARD: {
        sightline: {
          consumerId: '123456'
        }
      }
    },
    paymentMethodDetails: {
      sightline: {
        consumerId: '1232131'
      }
    },
    merchantConfiguration: {
      isAutoSave: true
    },
    accountConfiguration: {
      autoSave: true
    },
    paymentMethodsConfig: {
      paymentMethods: [
        {
          paymentMethod: 'CARD',
          currencyCode: 'USD',
          currency: 'USD',
          accountId: '1009688230',
          mcc: '7801',
          mccDescription: 'all',
          accountConfiguration: {
            id: 'da10a473-bce2-4322-bb91-36fe9bd0c4df',
            allowOnlySavedDebitCardForWithdrawl: false,
            threeDsVersionConfig: {
              VE: 'SKIP_3DS',
              VI: 'THREE_D_S_TWO',
              MD: 'THREE_D_S_TWO',
              AM: 'SKIP_3DS',
              MC: 'SKIP_3DS',
              DI: 'SKIP_3DS'
            },
            withdrawalConfig: {
              VE: 'BOTH',
              VI: 'BOTH',
              MD: 'BOTH',
              AM: 'BOTH',
              MC: 'BOTH',
              DI: 'BOTH'
            },
            allowOnlySavedCardsForWithdrawl: false,
            autoSave: false,
            removeDeleteButton: false,
            checkoutConfiguration: { card: { blockEditBillingDetails: false } }
          }
        },
        {
          paymentMethod: 'VIPPREFERRED',
          currencyCode: 'USD',
          currency: 'USD',
          accountId: '1010444390',
          mcc: '7801'
        },
        {
          paymentMethod: 'SIGHTLINE',
          currencyCode: 'USD',
          currency: 'USD',
          accountId: '1010804430',
          mcc: '7801',
          mccDescription: 'jdfkjgh',
          accountConfiguration: {
            id: '2e9ef68d-b88a-4a27-8401-527e9ca6f9cf',
            autoSave: false,
            allowAddingSavedCardsForDeposits: true,
            allowEditOnSavedCardsForDeposits: true,
            allowDeleteOnSavedCardsForDeposits: true
          }
        },
        {
          paymentMethod: 'INSTANTACH',
          currencyCode: 'USD',
          currency: 'USD',
          accountId: '1011872740',
          mcc: '1234',
          mccDescription: 'desc'
        },
        {
          paymentMethod: 'SKRILL',
          currencyCode: 'USD',
          currency: 'USD',
          accountId: '1010608990',
          mcc: '8999',
          mccDescription: 'mcc test'
        },
        {
          paymentMethod: 'NETELLER',
          currencyCode: 'USD',
          currency: 'USD',
          accountId: '1011872748'
        },
        {
          paymentMethod: 'PAYSAFECARD',
          currencyCode: 'USD',
          currency: 'USD',
          accountId: '1014716100',
          mcc: '8999',
          mccDescription: 'test'
        },
        {
          paymentMethod: 'PAYSAFECASH',
          currencyCode: 'USD',
          currency: 'USD',
          accountId: '1014716110',
          mcc: '8999',
          mccDescription: 'test'
        },
        {
          paymentMethod: 'ACH',
          currencyCode: 'USD',
          currency: 'USD',
          accountId: '1013691430'
        },
        {
          paymentMethod: 'PAYPAL',
          currencyCode: 'USD',
          currency: 'USD',
          accountId: '1013718110'
        }
      ]
    }
  };
  let router = {
    navigate: () => {}
  };
  let paymentFailureService = {
    heading: '',
    message: ''
  };
  let paymentMethodsService = {
    getBinLookup: (cardNum: string) => of({})
  };

  let translateStub = {
    use: () => {}
  };

  let paymentHandleService = {
    isValidAmount: true,
    setBillingAddress: () => {},
    createPaymentHandle: () => {},
    createSavedPaymentHandle: () => {},
    setSelectedCard: () => {}
  };
  let communication: CommunicationProvider;
  let redirectionHandlerService: RedirectionHandlerService;

  let createPaymentHandleSpy: jasmine.Spy;
  let createSavedPaymentHandleSpy: jasmine.Spy;
  let sendPaymentHandlePayableSpy: jasmine.Spy;
  let handleRedirectFlowSpy: jasmine.Spy;
  let navigateSpy: jasmine.Spy;

  const SAMPLE_VISA_CARD = '4530 9100 0001 2345';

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
      imports: [
        CommonModule,
        ReactiveFormsModule,
        FormsModule,
        TranslateModule.forRoot({})
      ],
      declarations: [
        AddNewCreditDebitCardComponent,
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
        { provide: PaymentMethodsService, useValue: paymentMethodsService },
        { provide: TranslateService, useValue: translateStub }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddNewCreditDebitCardComponent);
    comp = fixture.componentInstance;
    comp.ngOnInit();
  });

  it('should instantiate the Component', () => {
    expect(comp).toBeDefined();
  });

  xit('should correctly validate the Card Number for a minimum length of 12 with 2 spaces', () => {
    fixture.detectChanges();
    enterCardNumber('4111 1111 112');
    let cardErrorMessageDebugElement = fixture.debugElement.query(
      By.css('.field-error-msg')
    );
    expect(cardErrorMessageDebugElement).toBeNull(
      'No error message should be displayed before clicking Pay'
    );

    clickOnPayButton();
    cardErrorMessageDebugElement = fixture.debugElement.queryAll(
      By.css('.field-error-msg')
    )[0];
    expect(
      cardErrorMessageDebugElement.nativeElement.textContent.trim()
    ).toEqual('Card number min length is 12');

    enterCardNumber('5191 3300 0000 4415');
    cardErrorMessageDebugElement = fixture.debugElement.queryAll(
      By.css('.field-error-msg')
    )[0];
    expect(
      cardErrorMessageDebugElement.nativeElement.textContent.trim()
    ).toEqual(
      'Name is required.',
      'No error message should be seen for card numbers'
    );
  });

  it('should correctly validate the Card Number for a maximum length of 19 with 4 spaces', () => {
    fixture.detectChanges();
    enterCardNumber('4111 1111 1111 1111 1115');
    const cardNoDebugElement = fixture.debugElement.query(By.css('input'));
    expect(cardNoDebugElement.nativeElement.value).toEqual(
      '4111 1111 1111 1111 111',
      'It should not allow to enter more than 23 characters'
    );
  });

  it('should only accept numbers as input in Card Number', () => {
    fixture.detectChanges();
    enterCardNumber('Random Card Number4');
    const cardNoDebugElement = fixture.debugElement.query(By.css('input'));
    expect(cardNoDebugElement.nativeElement.value).toEqual(
      '4',
      "Shouldn't accept any text apart from numbers"
    );
  });

  xit('should validate Card Number with Luhn Card Algorithm', () => {
    fixture.detectChanges();
    enterCardNumber('4111 1111 1111 1111 111');
    let cardErrorMessageDebugElement = fixture.debugElement.query(
      By.css('.field-error-msg')
    );
    expect(cardErrorMessageDebugElement).toBeNull(
      'No error message should be displayed before clicking Pay'
    );
    clickOnPayButton();
    cardErrorMessageDebugElement = fixture.debugElement.queryAll(
      By.css('.field-error-msg')
    )[0];
    expect(
      cardErrorMessageDebugElement.nativeElement.textContent.trim()
    ).toEqual('Invalid Card Number');
    enterCardNumber('4111 1111 1111 1111 110');
    cardErrorMessageDebugElement = fixture.debugElement.queryAll(
      By.css('.field-error-msg')
    )[0];
    expect(
      cardErrorMessageDebugElement.nativeElement.textContent.trim()
    ).toEqual(
      'Name is required.',
      'No error message should be seen for card numbers'
    );
  });

  xit('should validate Card Number to only allow VISA and Mastercard Cards', () => {
    fixture.detectChanges();
    enterCardNumber('3735 1100 0000 005');
    let cardErrorMessageDebugElement = fixture.debugElement.query(
      By.css('.field-error-msg')
    );
    expect(cardErrorMessageDebugElement).toBeNull(
      'No error message should be displayed before clicking Pay'
    );
    clickOnPayButton();
    cardErrorMessageDebugElement = fixture.debugElement.queryAll(
      By.css('.field-error-msg')
    )[0];
    enterCardNumber(SAMPLE_VISA_CARD);
    cardErrorMessageDebugElement = fixture.debugElement.queryAll(
      By.css('.field-error-msg')
    )[0];
    expect(
      cardErrorMessageDebugElement.nativeElement.textContent.trim()
    ).toEqual(
      'Name is required.',
      'No error message should be seen for card numbers'
    );
  });

  xit('should have a check to see all the fields are required', () => {
    fixture.detectChanges();
    clickOnPayButton();
    let cardErrorMessageDebugElement = fixture.debugElement.queryAll(
      By.css('.field-error-msg')
    )[0];
    expect(
      cardErrorMessageDebugElement.nativeElement.textContent.trim()
    ).toEqual('Card number is required.');
    enterCardNumber(SAMPLE_VISA_CARD);
    let fieldsErrorMessageDebugElement = fixture.debugElement.queryAll(
      By.css('.field-error-msg')
    )[0];
    expect(
      fieldsErrorMessageDebugElement.nativeElement.textContent.trim()
    ).toEqual(
      'Name is required.',
      'It should show only message pertaining to card holder name error'
    );
    enterCardHolderName('TEST CUSTOMER');
    fieldsErrorMessageDebugElement = fixture.debugElement.queryAll(
      By.css('.field-error-msg')
    )[0];
    expect(
      fieldsErrorMessageDebugElement.nativeElement.textContent.trim()
    ).toEqual(
      'Expiry date is required.',
      'Message should change to invalid expiry date'
    );
    enterExpiryDate(
      getFormattedDate(new Date().getMonth(), new Date().getFullYear())
    );
    fieldsErrorMessageDebugElement = fixture.debugElement.queryAll(
      By.css('.field-error-msg')
    )[0];
    expect(
      fieldsErrorMessageDebugElement.nativeElement.textContent.trim()
    ).toEqual(
      'Security code is required.',
      'Message should change to reflect error on CVV'
    );
    enterSecurityCode('1234');
    fieldsErrorMessageDebugElement = fixture.debugElement.query(
      By.css('.field-error-msg')
    );
    expect(fieldsErrorMessageDebugElement).toBeNull();
  });

  xit('should validate the Card Holder name for Special Characters', () => {
    fixture.detectChanges();
    enterCardHolderName('1John $Smith');
    clickOnPayButton();
    let cardHolderNameErrorMessageDebugElement = fixture.debugElement.queryAll(
      By.css('.field-error-msg')
    )[1];
    expect(
      cardHolderNameErrorMessageDebugElement.nativeElement.textContent.trim()
    ).toEqual('Please enter a valid Name');
  });

  xit('should validate the max length of Card Holder Name', () => {
    fixture.detectChanges();
    enterCardHolderName(
      'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA'
    );
    clickOnPayButton();
    let cardHolderNameErrorMessageDebugElement = fixture.debugElement.queryAll(
      By.css('.field-error-msg')
    )[1];
    expect(
      cardHolderNameErrorMessageDebugElement.nativeElement.textContent.trim()
    ).toEqual('Name max length is 40');
  });

  xit('should validate the min length of Security Code', () => {
    fixture.detectChanges();
    enterCardNumber(SAMPLE_VISA_CARD);
    enterCardHolderName('John Smith');
    enterExpiryDate(
      getFormattedDate(new Date().getMonth(), new Date().getFullYear())
    );
    enterSecurityCode('1');
    let fieldsErrorMessageDebugElement = fixture.debugElement.query(
      By.css('.field-error-msg')
    );
    expect(fieldsErrorMessageDebugElement).toBeNull();
    clickOnPayButton();
    fieldsErrorMessageDebugElement = fixture.debugElement.query(
      By.css('.field-error-msg')
    );
    expect(
      fieldsErrorMessageDebugElement.nativeElement.textContent.trim()
    ).toEqual(
      'Security code min length is 3',
      'Security code minimum length should be validated'
    );
    enterSecurityCode('123');
    fieldsErrorMessageDebugElement = fixture.debugElement.query(
      By.css('.field-error-msg')
    );
    expect(fieldsErrorMessageDebugElement).toBeNull();
  });

  xit('should validate the max length of Security Code', () => {
    fixture.detectChanges();
    enterCardNumber(SAMPLE_VISA_CARD);
    enterExpiryDate(
      getFormattedDate(new Date().getMonth(), new Date().getFullYear())
    );
    enterCardHolderName('John Smith');
    enterSecurityCode('12345');
    clickOnPayButton();
    const fieldsErrorMessageDebugElement = fixture.debugElement.query(
      By.css('.field-error-msg')
    );
    expect(
      fieldsErrorMessageDebugElement.nativeElement.textContent.trim()
    ).toEqual(
      'Security code max length is 4',
      'Security code maximum length should be validated'
    );
  });

  xit('should validate the input in Security Code to be numbers', () => {
    fixture.detectChanges();
    enterCardNumber(SAMPLE_VISA_CARD);
    enterExpiryDate(
      getFormattedDate(new Date().getMonth(), new Date().getFullYear())
    );
    enterCardHolderName('John Smith');
    enterSecurityCode('ABC');
    clickOnPayButton();
    const fieldsErrorMessageDebugElement = fixture.debugElement.query(
      By.css('.field-error-msg')
    );
    expect(
      fieldsErrorMessageDebugElement.nativeElement.textContent.trim()
    ).toEqual(
      'Security code is required.',
      'Security code should be in number format.'
    );
  });

  it('should detect a Visa Card on entering Card No', () => {
    const VISA = 'visa';
    detectCard('4500 0300 0000 0004', VISA);
  });

  it('should detect a Mastercard Card on entering Card No', () => {
    const MASTERCARD = 'mastercard';
    detectCard('5555 5555 5555 4444', MASTERCARD);
    detectCard('5555 5555 5555 4444', MASTERCARD);
    detectCard('5105 1051 0510 5100', MASTERCARD);
    detectCard('5457 4900 0000 8763', MASTERCARD);
    detectCard('5258 1100 0000 0005', MASTERCARD);
    detectCard('2221 0012 3412 3456', MASTERCARD);
  });

  it('should detect a Maestro Card on entering Card No', () => {
    const MAESTRO = 'maestro';
    detectCard('5036 1500 0000 1115', MAESTRO);
    detectCard('6277 4114 7710 0000', MAESTRO);
    detectCard('6277 4114 7720 0002', MAESTRO);
    detectCard('6759 9500 0000 0162', MAESTRO);
  });

  it('should detect a Diners Club Card on entering Card No', () => {
    const DINERSCLUB = 'dinersclub';
    detectCard('3040 6040 4418 11', DINERSCLUB);
    detectCard('3945 4671 7869 9073', DINERSCLUB);
    detectCard('3802 8700 6457 8040', DINERSCLUB);
  });

  it('should detect an American Express Card on entering Card No', () => {
    const AMERICANEXPRESS = 'american express';
    detectCard('3735 1100 0000 005', AMERICANEXPRESS);
    detectCard('3735 2201 0100 107', AMERICANEXPRESS);
    detectCard('3701 2345 6789 017', AMERICANEXPRESS);
    detectCard('3701 2345 6789 116', AMERICANEXPRESS);
    detectCard('3755 2936 0131 002', AMERICANEXPRESS);
  });

  it('it should detect a JCB Card on entering Card No', () => {
    const JCB = 'jcb';
    detectCard('3569 9900 0000 0009', JCB);
    detectCard('3566 0020 2036 0505', JCB);
    detectCard('3530 1113 3330 0000', JCB);
  });

  it('it should detect Discover Card on entering Card No', () => {
    const DISCOVER = 'discover';
    detectCard('6011 2345 6789 0123', DISCOVER);
  });

  xit('should call payment handle when customer enters their cards', () => {
    fixture.detectChanges();
    enterCardNumber(SAMPLE_VISA_CARD);
    enterExpiryDate(
      getFormattedDate(new Date().getMonth(), new Date().getFullYear())
    );
    enterCardHolderName('John Smith');
    enterSecurityCode('1234');
    createPaymentHandleSpy.and.returnValue(
      of(CARDS_WITHOUT_3DS_PAYMENT_HANDLE)
    );
    clickOnPayButton();
    expect(createPaymentHandleSpy).toHaveBeenCalledTimes(1);
    expect(sendPaymentHandlePayableSpy).toHaveBeenCalledWith(
      null,
      CARDS_WITHOUT_3DS_PAYMENT_HANDLE
    );
  });

  xit('should navigate to failure page when payment handle creation call fails', () => {
    fixture.detectChanges();
    enterCardNumber(SAMPLE_VISA_CARD);
    enterExpiryDate(
      getFormattedDate(new Date().getMonth(), new Date().getFullYear())
    );
    enterCardHolderName('John Smith');
    enterSecurityCode('1234');
    const serverError = new HttpErrorResponse({
      error: 'Internal Error',
      status: 400
    });
    createPaymentHandleSpy.and.returnValue(throwError(serverError));
    clickOnPayButton();
    expect(createPaymentHandleSpy).toHaveBeenCalledTimes(1);
    expect(navigateSpy).toHaveBeenCalledWith(['/desktop/failure']);
  });

  xit('should call redirection service to handle 3DS card payments', () => {
    fixture.detectChanges();
    enterCardNumber(SAMPLE_VISA_CARD);
    enterExpiryDate(
      getFormattedDate(new Date().getMonth(), new Date().getFullYear())
    );
    enterCardHolderName('John Smith');
    enterSecurityCode('1234');
    createPaymentHandleSpy.and.returnValue(
      of(CARDS_WITH_3DS_PAYMENT_HANDLE)
    );
    handleRedirectFlowSpy.and.callFake(
      (url: string, callback: () => {}, failureCallback: () => {}) => {
        callback();
      }
    );
    clickOnPayButton();
    expect(createPaymentHandleSpy).toHaveBeenCalledTimes(1);
    expect(sendPaymentHandlePayableSpy).toHaveBeenCalledWith(
      null,
      CARDS_WITH_3DS_PAYMENT_HANDLE
    );
    expect(handleRedirectFlowSpy).toHaveBeenCalled();
  });

  it('should not create payment handle for invalid form', () => {
    fixture.detectChanges();
    enterCardNumber(SAMPLE_VISA_CARD);
    enterExpiryDate(
      getFormattedDate(new Date().getMonth(), new Date().getFullYear())
    );
    enterCardHolderName('John Smith');
    enterSecurityCode('12345');
    clickOnPayButton();
    expect(createPaymentHandleSpy).not.toHaveBeenCalled();
  });

  xit('should call Saved Payment Handle when customer chooses to save their card', () => {
    fixture.detectChanges();
    enterCardNumber(SAMPLE_VISA_CARD);
    enterExpiryDate(
      getFormattedDate(new Date().getMonth(), new Date().getFullYear())
    );
    enterCardHolderName('John Smith');
    enterSecurityCode('1234');
    clickSaveCard();
    createSavedPaymentHandleSpy.and.returnValue(
      of(CARDS_WITHOUT_3DS_PAYMENT_HANDLE)
    );
    clickOnPayButton();
    expect(createSavedPaymentHandleSpy).toHaveBeenCalledTimes(1);
    expect(sendPaymentHandlePayableSpy).toHaveBeenCalledWith(
      null,
      CARDS_WITHOUT_3DS_PAYMENT_HANDLE
    );
  });

  it('should disable pay button when amount is not valid', () => {
    const paymentHandleInjectedService = TestBed.get(PaymentHandleService);
    paymentHandleInjectedService.isValidAmount = false;
    fixture.detectChanges();
    const payButtonDebugElement = fixture.debugElement.query(By.css('button'));
    expect(payButtonDebugElement.nativeElement.disabled).toEqual(true);
  });

  xit('should show Withdraw text instead of pay in payout mode', () => {
    const setupConfigInjectedService = TestBed.get(SetupConfigProvider);
    setupConfigInjectedService.payout = true;
    fixture.detectChanges();
    const payButtonDebugElement = fixture.debugElement.query(By.css('button'));
    expect(payButtonDebugElement.nativeElement.innerText.trim()).toEqual(
      'Withdraw 12.20 $'
    );
  });

  it('save checkbox should be checked by default if flag is true', () => {
    const setupConfigInjectedService = TestBed.get(SetupConfigProvider);
    setupConfigInjectedService.payout = false;
    fixture.detectChanges();
    expect(comp.cardsForm.get('saveCardDetails').value).toEqual(true);
  });

  function clickSaveCard() {
    const saveCardDebugElement = fixture.debugElement.query(
      By.css('#checkbox1')
    );
    click(saveCardDebugElement.nativeElement);
    fixture.detectChanges();
  }

  function enterCardNumber(value: string) {
    const cardNoDebugElement = fixture.debugElement.queryAll(
      By.css('input')
    )[0];
    enterInput(cardNoDebugElement, value);
    fixture.detectChanges();
  }

  function enterExpiryDate(value: string) {
    comp.cardsForm.get('expiryDate').setValue(value);
    fixture.detectChanges();
  }

  function enterCardHolderName(value: string) {
    const cardHolderNameDebugElement = fixture.debugElement.queryAll(
      By.css('input')
    )[1];
    enterInput(cardHolderNameDebugElement, value);
    fixture.detectChanges();
  }

  function enterSecurityCode(value: string) {
    const securityCodeDebugElement = fixture.debugElement.queryAll(
      By.css('input')
    )[2];
    enterInput(securityCodeDebugElement, value);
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

  function detectCard(cardNo: string, cardType: string) {
    fixture.detectChanges();
    enterCardNumber(cardNo);
    expect(comp.selectedCard.name).toEqual(cardType);
  }
});

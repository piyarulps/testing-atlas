import { CommonModule } from '@angular/common';
import {
  Component,
  DebugElement,
  EventEmitter,
  Input,
  Output
} from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { CommunicationProvider } from '../../../../services/communication.provider';
import {
  EVENT_TYPES,
  EventPayload,
  EventService
} from '../../../../services/event.service';
import { PaymentHandleService } from '../../../../services/payment-handle.service';
import { RedirectionHandlerService } from '../../../../services/redirection-handler.service';
import { UtilService } from '../../../../services/util.service';
import { AddressService } from './../../../../services/address.service';
import { ConfigService } from './../../../../services/config.service';
import { PaymentFailureService } from './../../../../services/payment-failure.service';
import { SetupConfigProvider } from './../../../../services/setup-config.provider';
import { click, enterInput } from './../../../../test-helpers/testing-utils';
import { UsedDebitCreditCardComponent } from './used-debit-credit-card.component';

const SAVED_CARDS = [
  {
    id: '52c54707-a536-4c3d-b2e9-ebdba8c1bd3e',
    timeToLiveSeconds: '899',
    usage: 'LOOKUP',
    paymentType: 'CARD',
    paymentHandleToken: 'hdhfsafhdfsahg',
    card: {
      lastDigits: '1111',
      cardExpiry: {
        month: '12',
        year: '2020'
      },
      cardBin: '453091',
      cardType: 'visa',
      cardImage: 'visa.svg',
      holderName: 'TEST CUSTOMER',
      cardCategory: 'DEBIT'
    },
    billingDetailsId: '6a275b7c-6f11-4ed1-ae77-21071724574a',
    billingDetails: null as any
  }
];

@Component({ selector: 'app-edit-card-details', template: '' })
class MockEditCardComponent {
  @Input() card: any;
  @Output() ok = new EventEmitter();
  @Output() cancel = new EventEmitter();
}

@Component({ selector: 'app-delete-card', template: '' })
class MockDeleteCardComponent {
  @Input() cardLastDigits: string;
  @Output() ok = new EventEmitter();
  @Output() cancel = new EventEmitter();
}

describe('Used Credit Debit Card Component', () => {
  let fixture: ComponentFixture<UsedDebitCreditCardComponent>;
  let comp: UsedDebitCreditCardComponent;
  let debugElement: DebugElement;

  let addressService: AddressService;
  let getAddressSpy: jasmine.Spy;

  let setupConfig = {
    payout: false,
    displayAmount: '$12.20',
    displayButtonAmount: '$12.20',
    savedAddresses: [
      {
        id: '6a275b7c-6f11-4ed1-ae77-21071724574a',
        status: 'ACTIVE',
        nickName: 'Home',
        street: '100 Queen',
        street2: 'Unit 201',
        city: 'Toronto',
        zip: 'M5H 2N2',
        country: 'CA',
        state: 'ON',
        recipientName: 'Jane Smith',
        phone: '647-788-3901'
      }
    ],
    deletePaymentHandle() {},
    merchantConfiguration: {
      maxNoOfSavedCards: 99,
      isAutoSave: false,
      isRemoveDeleteButton: false,
      isAllowOnlySavedCardsForWithdraw: false
    },
    accountConfiguration: {
      autoSave: false,
      removeDeleteButton: false,
      allowOnlySavedCardsForWithdrawl: false,
      allowOnlySavedDebitCardForWithdrawl: false,
      checkoutConfiguration: {
        card: { blockEditBillingDetails: false }
      },
      threeDsVersionConfig: {
        DI: 'SKIP_3DS',
        MC: 'THREE_D_S_ONE',
        VI: 'THREE_D_S_ONE'
      }
    }
  };

  const showLoaderObj: EventPayload = {
    type: EVENT_TYPES.SHOW_LOADER,
    data: null
  };
  const hideLoaderObj: EventPayload = {
    type: EVENT_TYPES.HIDE_LOADER,
    data: null
  };
  let router = {
    navigate: () => {}
  };
  let paymentFailureService = {
    heading: '',
    message: ''
  };
  let paymentHandleService = {
    isValidAmount: true,
    createPaymentHandleFromSavedPaymentHandle: () => {},
    deleteSavedPaymentHandle: () => {},
    setSelectedCard: () => {}
  };

  let navigateSpy: jasmine.Spy;

  beforeEach(async(() => {
    navigateSpy = spyOn(router, 'navigate');

    addressService = jasmine.createSpyObj('AddressService', [
      'getAddressString'
    ]);

    const utilService = jasmine.createSpyObj('UtilService', [
      'filterOutNonNumbericKeys',
      'markControlsAsDirty',
      'extractErrorMsg',
      'handleErrors',
      'wkFix'
    ]);
    const communicationService = jasmine.createSpyObj('CommunicationProvider', [
      'sendPaymentHandlePayable'
    ]);
    const redirectionService = jasmine.createSpyObj(
      'RedirectionHandlerService',
      ['handleRedirectFlow']
    );
    const eventService = jasmine.createSpyObj('EventService', ['emit']);

    getAddressSpy = addressService.getAddressString as jasmine.Spy;
    getAddressSpy.and.stub();

    TestBed.configureTestingModule({
      imports: [CommonModule, ReactiveFormsModule],
      declarations: [
        UsedDebitCreditCardComponent,
        MockEditCardComponent,
        MockDeleteCardComponent
      ],
      providers: [
        ConfigService,
        { provide: SetupConfigProvider, useValue: setupConfig },
        { provide: AddressService, useValue: addressService },
        { provide: UtilService, useValue: utilService },
        { provide: CommunicationProvider, useValue: communicationService },
        { provide: RedirectionHandlerService, useValue: redirectionService },
        { provide: EventService, useValue: eventService },
        { provide: PaymentHandleService, useValue: paymentHandleService },
        { provide: Router, useValue: router },
        { provide: PaymentFailureService, useValue: paymentFailureService }
      ]
    })
      .compileComponents()
      .then(() => {
        fixture = TestBed.createComponent(UsedDebitCreditCardComponent);
        comp = fixture.componentInstance;
        debugElement = fixture.debugElement;
        comp.savedCards = SAVED_CARDS;
      })
      .catch((error: any) => {
        console.error(
          'Failed to instantiate Used Credit Debit Card Component: ' + error
        );
      });
  }));

  it('should instantiate the component.', () => {
    expect(comp).toBeDefined();
  });

  it('should select the card on clicking on it and show the CVV field and other details', () => {
    fixture.detectChanges();
    let cvvDebugElement = debugElement.query(By.css("input[type='password']"));
    expect(cvvDebugElement).toBeNull();
    selectCard();
    let cardHolderNameDebugElement = debugElement.queryAll(
      By.css('h6.name')
    )[0];
    expect(cardHolderNameDebugElement.nativeElement.innerText.trim()).toEqual(
      'TEST CUSTOMER'
    );
    cvvDebugElement = debugElement.query(By.css("input[type='password']"));
    expect(cvvDebugElement).not.toBeNull(
      'A Input box should be shown to enter the CVV'
    );
    expect(comp.selectedCard.id).toEqual(
      '52c54707-a536-4c3d-b2e9-ebdba8c1bd3e'
    );
    expect(comp.selectedAddress.id).toEqual(
      '6a275b7c-6f11-4ed1-ae77-21071724574a'
    );
  });

  it('should validate the CVV field properly', () => {
    fixture.detectChanges();
    selectCard();
    enterCVV('12');
    let cvvErrorMessageDebugElement = debugElement.queryAll(
      By.css('div.form-field-error')
    )[0];
    expect(cvvErrorMessageDebugElement.nativeElement.innerText.trim()).toEqual(
      'Please Enter CVV/Security code',
      'Should validate minimum length of CVV'
    );
    fixture.detectChanges();
    enterCVV('abc');
    cvvErrorMessageDebugElement = debugElement.queryAll(
      By.css('div.form-field-error')
    )[0];
    expect(cvvErrorMessageDebugElement.nativeElement.innerText.trim()).toEqual(
      'Please Enter CVV/Security code',
      'Should validate regex of CVV to be numbers'
    );
    enterCVV('');
    cvvErrorMessageDebugElement = debugElement.queryAll(
      By.css('div.form-field-error')
    )[0];
    expect(cvvErrorMessageDebugElement.nativeElement.innerText.trim()).toEqual(
      'Please Enter CVV/Security code',
      'Should make Cvv field as required.'
    );
    enterCVV('123');
    cvvErrorMessageDebugElement = debugElement.queryAll(
      By.css('div.form-field-error')
    )[0];
    expect(cvvErrorMessageDebugElement).toBeUndefined(
      'Should not show any errors on valid CVV'
    );
    expect(comp.savedCardForm.valid).toEqual(true, 'Form should be valid');
  });

  it('should show expiry date in readable format', () => {
    let card = SAVED_CARDS[0];
    expect(comp.getExpiryDate(card)).toEqual('12/20');
    card.card.cardExpiry.month = '1';
    expect(comp.getExpiryDate(card)).toEqual('01/20');
  });

  it('should handle delete success', () => {
    fixture.detectChanges();
    selectCard();
    let deleteDebugElement = debugElement.queryAll(By.css('a'))[1];
    click(deleteDebugElement);
    expect(comp.cardToBeDeleted).toBeTruthy();

    const eventServiceSpy = TestBed.get(EventService);
    const paymentHandleInjectedService = TestBed.get(PaymentHandleService);
    const paymentHandleServiceSpy = spyOn(
      paymentHandleInjectedService,
      'deleteSavedPaymentHandle'
    ).and.returnValue(of({}));
    const setupConfigProvider = TestBed.get(SetupConfigProvider);
    const deleteHandleSpy = spyOn(setupConfigProvider, 'deletePaymentHandle');

    comp.deleteCard();
    expect(paymentHandleServiceSpy).toHaveBeenCalled();
    expect(deleteHandleSpy).toHaveBeenCalledWith(SAVED_CARDS[0]);
    expect(comp.cardToBeDeleted).toBeNull();
    expect(eventServiceSpy.emit).toHaveBeenCalledWith(hideLoaderObj);
  });

  it('should handle delete failure', () => {
    fixture.detectChanges();
    selectCard();
    let deleteDebugElement = debugElement.queryAll(By.css('a'))[1];
    click(deleteDebugElement);
    expect(comp.cardToBeDeleted).toBeTruthy();

    const eventServiceSpy = TestBed.get(EventService);
    const paymentHandleInjectedService = TestBed.get(PaymentHandleService);
    const paymentHandleServiceSpy = spyOn(
      paymentHandleInjectedService,
      'deleteSavedPaymentHandle'
    ).and.returnValue(throwError('network error'));
    const utilServiceSpy = TestBed.get(UtilService);
    const setupConfigProvider = TestBed.get(SetupConfigProvider);
    const deleteHandleSpy = spyOn(setupConfigProvider, 'deletePaymentHandle');
    comp.deleteCard();

    expect(eventServiceSpy.emit).toHaveBeenCalledWith(showLoaderObj);
    expect(eventServiceSpy.emit).toHaveBeenCalledWith(hideLoaderObj);
    expect(utilServiceSpy.handleErrors).toHaveBeenCalled();
    expect(deleteHandleSpy).not.toHaveBeenCalled();
    expect(paymentHandleServiceSpy).toHaveBeenCalled();
  });

  it('should be able to pay for valid cvv form', () => {
    fixture.detectChanges();
    const paymentHandleInjectedService = TestBed.get(PaymentHandleService);
    const paymentHandleServiceSpy = spyOn(
      paymentHandleInjectedService,
      'createPaymentHandleFromSavedPaymentHandle'
    ).and.returnValue(throwError('network error'));
    const handleSuccessSpy = spyOn(comp, 'handlePaymentHandleResponse');
    selectCard();
    const payDebugElement = debugElement.queryAll(By.css('button'))[0];
    click(payDebugElement);
    expect(paymentHandleServiceSpy).not.toHaveBeenCalled();

    enterCVV('123');

    click(payDebugElement);
    expect(navigateSpy).toHaveBeenCalledWith(['/desktop/failure']);

    paymentHandleServiceSpy.and.returnValue(of({}));
    click(payDebugElement);
    expect(paymentHandleServiceSpy).toHaveBeenCalled();
    expect(handleSuccessSpy).toHaveBeenCalled();
  });

  it('previous page functionality should work', () => {
    fixture.detectChanges();
    selectCard();
    const populateSpy = spyOn(comp, 'populateVisibleCards');
    comp.startIndexOfPage = -1;
    comp.prevPage();
    expect(populateSpy).not.toHaveBeenCalled();

    comp.startIndexOfPage = 1;
    comp.pageSize = 1;
    comp.prevPage();
    expect(populateSpy).toHaveBeenCalled();
  });

  it('next page functionality should work', () => {
    const populateSpy = spyOn(comp, 'populateVisibleCards');
    comp.startIndexOfPage = 0;
    comp.pageSize = 2;
    comp.nextPage();
    expect(populateSpy).not.toHaveBeenCalled();

    comp.savedCards.push(SAVED_CARDS[0]);
    comp.nextPage();
    expect(populateSpy).toHaveBeenCalled();
  });

  it('next and previous page buttons be visible and functional', () => {
    fixture.detectChanges();
    const populateSpy = spyOn(comp, 'populateVisibleCards');
    let nextDebugElement = debugElement.queryAll(By.css('a'))[0];
    expect(nextDebugElement).toBeUndefined();

    comp.savedCards.push(SAVED_CARDS[0]);
    comp.savedCards.push(SAVED_CARDS[0]);
    comp.savedCards.push(SAVED_CARDS[0]);
    fixture.detectChanges();
    nextDebugElement = debugElement.queryAll(By.css('a'))[0];
    expect(nextDebugElement).toBeDefined();
    click(nextDebugElement);
    expect(populateSpy).toHaveBeenCalled();

    fixture.detectChanges();
    let prevDebugElement = debugElement.queryAll(By.css('a'))[0];
    expect(prevDebugElement).toBeDefined();
    click(prevDebugElement);
    expect(populateSpy).toHaveBeenCalledTimes(2);
  });

  it('should disable pay button when amount is not valid', () => {
    const paymentHandleInjectedService = TestBed.get(PaymentHandleService);
    paymentHandleInjectedService.isValidAmount = false;
    fixture.detectChanges();
    selectCard();
    const payButtonDebugElement = fixture.debugElement.query(By.css('button'));
    expect(payButtonDebugElement.nativeElement.disabled).toEqual(true);
  });

  it('should show Withdraw text instead of pay in payout mode', () => {
    const setupConfigInjectedService = TestBed.get(SetupConfigProvider);
    setupConfigInjectedService.payout = true;
    fixture.detectChanges();
    selectCard();
    const payButtonDebugElement = fixture.debugElement.query(By.css('button'));
    expect(payButtonDebugElement.nativeElement.innerText.trim()).toEqual(
      'Withdraw $12.20'
    );
  });

  it('should display edit card link in payout mode', () => {
    const setupConfigInjectedService = TestBed.get(SetupConfigProvider);
    setupConfigInjectedService.payout = true;
    setupConfigInjectedService.accountConfiguration.allowOnlySavedCardsForWithdrawl =
      true;
    fixture.detectChanges();
    const editLink = fixture.debugElement.query(By.css('.card-edit-link'));
    expect(editLink).toBeDefined();
  });

  it('should not display edit card link in payout mode', () => {
    const setupConfigInjectedService = TestBed.get(SetupConfigProvider);
    setupConfigInjectedService.payout = true;
    setupConfigInjectedService.accountConfiguration.allowOnlySavedCardsForWithdrawl =
      false;
    fixture.detectChanges();
    const editLink = fixture.debugElement.query(By.css('.card-edit-link'));
    expect(editLink).toBeNull();
  });

  it('should handle delete card link in withdraw mode', () => {
    const setupConfigInjectedService = TestBed.get(SetupConfigProvider);
    setupConfigInjectedService.payout = true;
    setupConfigInjectedService.accountConfiguration.allowOnlySavedCardsForWithdrawl =
      false;
    fixture.detectChanges();
    const deletelink = fixture.debugElement.query(By.css('.delete-edit-link'));
    expect(deletelink).toBeDefined();
    const setupConfigInjectedServicee = TestBed.get(SetupConfigProvider);
    setupConfigInjectedServicee.payout = true;
    setupConfigInjectedServicee.accountConfiguration.allowOnlySavedCardsForWithdrawl =
      true;
    fixture.detectChanges();
    const link = fixture.debugElement.query(By.css('.delete-edit-link'));
    expect(link).toBeNull();
  });

  it('should handle delete card link in payment mode', () => {
    const setupConfigInjectedService = TestBed.get(SetupConfigProvider);
    setupConfigInjectedService.payout = false;
    setupConfigInjectedService.accountConfiguration.removeDeleteButton = false;
    fixture.detectChanges();
    const deletelink = fixture.debugElement.query(By.css('.delete-edit-link'));
    expect(deletelink).toBeDefined();
    const setupConfigInjectedServicee = TestBed.get(SetupConfigProvider);
    setupConfigInjectedServicee.payout = false;
    setupConfigInjectedServicee.accountConfiguration.removeDeleteButton = true;
    fixture.detectChanges();
    const link = fixture.debugElement.query(By.css('.delete-edit-link'));
    expect(link).toBeNull();
  });

  function selectCard() {
    let cardSelectionDebugElement = debugElement.queryAll(
      By.css("input[type='radio']")
    )[0];
    click(cardSelectionDebugElement);
    fixture.detectChanges();
  }

  function enterCVV(value: string) {
    let cvvDebugElement = debugElement.query(By.css("input[type='password']"));
    enterInput(cvvDebugElement, value);
    fixture.detectChanges();
  }
});

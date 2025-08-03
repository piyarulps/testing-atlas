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
import { click } from './../../../../test-helpers/testing-utils';
import { DirectDebitSavedAccountComponent } from './direct-debit-saved-account.component';

const SAVED_ACCOUNTS = [
  {
    id: '52c54707-a536-4c3d-b2e9-ebdba8c1bd3e',
    timeToLiveSeconds: '899',
    usage: 'LOOKUP',
    paymentType: 'ACH',
    paymentHandleToken: 'hdhfsafhdfsahg',
    ach: {
      lastDigits: '1111',
      accountHolderName: 'XYZ Company',
      accountNumber: '988772192',
      payMethod: 'WEB',
      accountType: 'CHECKING',
      routingNumber: '211589828'
    },
    billingDetailsId: '6a275b7c-6f11-4ed1-ae77-21071724574a',
    billingDetails: null as any
  }
];

@Component({ selector: 'app-direct-debit-edit-account', template: '' })
class MockEditAccountComponent {
  @Input() account: any;
  @Output() ok = new EventEmitter();
  @Output() cancel = new EventEmitter();
}

@Component({ selector: 'app-direct-debit-delete-account', template: '' })
class MockDeleteAccountComponent {
  @Input() accountLastDigits: string;
  @Output() ok = new EventEmitter();
  @Output() cancel = new EventEmitter();
}

describe('Direct Debit Saved Account Component', () => {
  let fixture: ComponentFixture<DirectDebitSavedAccountComponent>;
  let comp: DirectDebitSavedAccountComponent;
  let debugElement: DebugElement;

  let addressService: AddressService;
  let getAddressSpy: jasmine.Spy;

  let setupConfig = {
    payout: false,
    directDebitType: 'ACH',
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
    deletePaymentHandle() {}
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
    deleteSavedPaymentHandle: () => {}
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
        DirectDebitSavedAccountComponent,
        MockEditAccountComponent,
        MockDeleteAccountComponent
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
        fixture = TestBed.createComponent(DirectDebitSavedAccountComponent);
        comp = fixture.componentInstance;
        debugElement = fixture.debugElement;
        comp.savedAccounts = SAVED_ACCOUNTS;
      })
      .catch((error: any) => {
        console.error(
          'Failed to instantiate Direct Debit Saved Account Component: ' + error
        );
      });
  }));

  it('should instantiate the component.', () => {
    expect(comp).toBeDefined();
  });

  it('should select the account on clicking on it and show details', () => {
    fixture.detectChanges();
    selectAccount();
    let accountLastDigitsDebugElement = debugElement.queryAll(
      By.css('span')
    )[0];
    expect(
      accountLastDigitsDebugElement.nativeElement.innerText.trim()
    ).toEqual('1111');
    expect(comp.selectedAccount.id).toEqual(
      '52c54707-a536-4c3d-b2e9-ebdba8c1bd3e'
    );
    expect(comp.selectedAddress.id).toEqual(
      '6a275b7c-6f11-4ed1-ae77-21071724574a'
    );
  });

  it('should handle delete success', () => {
    fixture.detectChanges();
    selectAccount();
    let deleteDebugElement = debugElement.queryAll(By.css('a'))[1];
    click(deleteDebugElement);
    expect(comp.accountToBeDeleted).toBeTruthy();

    const eventServiceSpy = TestBed.get(EventService);
    const paymentHandleInjectedService = TestBed.get(PaymentHandleService);
    const paymentHandleServiceSpy = spyOn(
      paymentHandleInjectedService,
      'deleteSavedPaymentHandle'
    ).and.returnValue(of({}));
    const setupConfigProvider = TestBed.get(SetupConfigProvider);
    const deleteHandleSpy = spyOn(setupConfigProvider, 'deletePaymentHandle');

    comp.deleteAccount();
    expect(paymentHandleServiceSpy).toHaveBeenCalled();
    expect(deleteHandleSpy).toHaveBeenCalledWith(SAVED_ACCOUNTS[0]);
    expect(comp.accountToBeDeleted).toBeUndefined();
    expect(eventServiceSpy.emit).toHaveBeenCalledWith(hideLoaderObj);
  });

  it('should handle delete failure', () => {
    fixture.detectChanges();
    selectAccount();
    let deleteDebugElement = debugElement.queryAll(By.css('a'))[1];
    click(deleteDebugElement);
    expect(comp.accountToBeDeleted).toBeTruthy();

    const eventServiceSpy = TestBed.get(EventService);
    const paymentHandleInjectedService = TestBed.get(PaymentHandleService);
    const paymentHandleServiceSpy = spyOn(
      paymentHandleInjectedService,
      'deleteSavedPaymentHandle'
    ).and.returnValue(throwError('network error'));
    const utilServiceSpy = TestBed.get(UtilService);
    const setupConfigProvider = TestBed.get(SetupConfigProvider);
    const deleteHandleSpy = spyOn(setupConfigProvider, 'deletePaymentHandle');
    comp.deleteAccount();

    expect(eventServiceSpy.emit).toHaveBeenCalledWith(showLoaderObj);
    expect(eventServiceSpy.emit).toHaveBeenCalledWith(hideLoaderObj);
    expect(utilServiceSpy.handleErrors).toHaveBeenCalled();
    expect(deleteHandleSpy).not.toHaveBeenCalled();
    expect(paymentHandleServiceSpy).toHaveBeenCalled();
  });

  it('should be able to pay', () => {
    fixture.detectChanges();
    const paymentHandleInjectedService = TestBed.get(PaymentHandleService);
    const paymentHandleServiceSpy = spyOn(
      paymentHandleInjectedService,
      'createPaymentHandleFromSavedPaymentHandle'
    ).and.returnValue(throwError('network error'));
    const handleSuccessSpy = spyOn(comp, 'handlePaymentHandleResponse');
    selectAccount();
    const payDebugElement = debugElement.queryAll(By.css('button'))[0];
    click(payDebugElement);
    expect(navigateSpy).toHaveBeenCalledWith(['/desktop/failure']);

    paymentHandleServiceSpy.and.returnValue(of({}));
    click(payDebugElement);
    expect(paymentHandleServiceSpy).toHaveBeenCalled();
    expect(handleSuccessSpy).toHaveBeenCalled();
  });

  it('previous page functionality should work', () => {
    fixture.detectChanges();
    selectAccount();
    const populateSpy = spyOn(comp, 'showAccounts');
    comp.startIndexOfPage = -1;
    comp.prevPage();
    expect(populateSpy).not.toHaveBeenCalled();

    comp.startIndexOfPage = 1;
    comp.pageSize = 1;
    comp.prevPage();
    expect(populateSpy).toHaveBeenCalled();
  });

  it('next page functionality should work', () => {
    const populateSpy = spyOn(comp, 'showAccounts');
    comp.startIndexOfPage = 0;
    comp.pageSize = 2;
    comp.nextPage();
    expect(populateSpy).not.toHaveBeenCalled();

    comp.savedAccounts.push(SAVED_ACCOUNTS[0]);
    comp.nextPage();
    expect(populateSpy).toHaveBeenCalled();
  });

  it('next and previous page buttons be visible and functional', () => {
    fixture.detectChanges();
    const populateSpy = spyOn(comp, 'showAccounts');
    let nextDebugElement = debugElement.queryAll(By.css('a'))[0];
    expect(nextDebugElement).toBeUndefined();

    comp.savedAccounts.push(SAVED_ACCOUNTS[0]);
    comp.savedAccounts.push(SAVED_ACCOUNTS[0]);
    comp.savedAccounts.push(SAVED_ACCOUNTS[0]);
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
    selectAccount();
    const payButtonDebugElement = fixture.debugElement.query(By.css('button'));
    expect(payButtonDebugElement.nativeElement.disabled).toEqual(true);
  });

  it('should show Withdraw text instead of pay in payout mode', () => {
    const setupConfigInjectedService = TestBed.get(SetupConfigProvider);
    setupConfigInjectedService.payout = true;
    fixture.detectChanges();
    selectAccount();
    const payButtonDebugElement = fixture.debugElement.query(By.css('button'));
    expect(payButtonDebugElement.nativeElement.innerText.trim()).toEqual(
      'Withdraw $12.20'
    );
  });

  it('should display edit account link in payout mode', () => {
    const setupConfigInjectedService = TestBed.get(SetupConfigProvider);
    setupConfigInjectedService.payout = true;
    fixture.detectChanges();
    const editLink = fixture.debugElement.query(By.css('.card-edit-link'));
    expect(editLink).toBeDefined();
  });

  it('should handle delete account link in withdraw mode', () => {
    const setupConfigInjectedService = TestBed.get(SetupConfigProvider);
    setupConfigInjectedService.payout = true;
    fixture.detectChanges();
    const deletelink = fixture.debugElement.query(By.css('.delete-edit-link'));
    expect(deletelink).toBeDefined();
    const setupConfigInjectedServicee = TestBed.get(SetupConfigProvider);
    setupConfigInjectedServicee.payout = true;
    fixture.detectChanges();
    const link = fixture.debugElement.query(By.css('.delete-edit-link'));
    expect(link).toBeNull();
  });

  it('should handle delete account link in payment mode', () => {
    const setupConfigInjectedService = TestBed.get(SetupConfigProvider);
    setupConfigInjectedService.payout = false;
    fixture.detectChanges();
    const deletelink = fixture.debugElement.query(By.css('.delete-edit-link'));
    expect(deletelink).toBeDefined();
    const setupConfigInjectedServicee = TestBed.get(SetupConfigProvider);
    setupConfigInjectedServicee.payout = false;
    fixture.detectChanges();
    const link = fixture.debugElement.query(By.css('.delete-edit-link'));
    expect(link).toBeNull();
  });

  function selectAccount() {
    let accountSelectionDebugElement = debugElement.queryAll(
      By.css("input[type='radio']")
    )[0];
    click(accountSelectionDebugElement);
    fixture.detectChanges();
  }
});

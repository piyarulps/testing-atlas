import { CommonModule } from '@angular/common';
import {
  Component,
  DebugElement,
  Input,
  NO_ERRORS_SCHEMA
} from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { Logger } from '../../../../../../../utils';
import { GlobalStateService } from '../../../../../services/global-state.service';
import { ConfigService } from '../../../../services/config.service';
import { SavedPaymentHandle } from '../../../../services/customer-saved-details.service';
import { SetupConfigProvider } from '../../../../services/setup-config.provider';
import { click } from '../../../../test-helpers/testing-utils';
import { PaymentFailureService } from './../../../../services/payment-failure.service';
import { LoaderComponent } from './../../../shared/components/loader/loader.component';
import { MobileDirectDebitComponent } from './mobile-direct-debit.component';

class MockSetupConfigProvider {
  payout: boolean;
  savedCustomerDetailsSubject = new Subject<void>();
  merchantConfigDetailsSubject = new Subject<void>();
  checkoutErrorSubject = new Subject<void>();
  savedCustomerDetails$ = this.savedCustomerDetailsSubject.asObservable();
  merchantConfigDetails$ = this.merchantConfigDetailsSubject.asObservable();
  checkoutError$ = this.checkoutErrorSubject.asObservable();
  directDebitType = 'ACH';

  simulateSavedCustomerDetailsHttpCall() {
    this.savedCustomerDetailsSubject.next();
  }

  simulateCheckoutError() {
    this.checkoutErrorSubject.next();
  }

  fetchCustomerDetails() {
    this.simulateSavedCustomerDetailsHttpCall();
  }

  getSavedPaymentHandles() {
    return [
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
          routingNumber: '211589828'
        },
        billingAddressId: '6a275b7c-6f11-4ed1-ae77-21071724574a'
      }
    ];
  }
}

@Component({ selector: 'app-direct-debit-saved-account', template: '' })
class DirectDebitSavedAccountStubComponent {
  @Input() savedAccounts: SavedPaymentHandle[];
}

@Component({ selector: 'app-direct-debit-new-account', template: '' })
class DirectDebitNewAccountStubComponent {
  @Input() account: any;
}

let comp: MobileDirectDebitComponent;
let fixture: ComponentFixture<MobileDirectDebitComponent>;
let debugElement: DebugElement;

@Component({ selector: 'app-section-loader', template: '' })
class SectionLoaderStubComponent {}

describe('Mobile Direct Debit Component', () => {
  let paymentFailureService = {
    heading: '',
    message: ''
  };

  let router = {
    navigate: () => {}
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [CommonModule, ReactiveFormsModule],
      declarations: [
        MobileDirectDebitComponent,
        DirectDebitSavedAccountStubComponent,
        DirectDebitNewAccountStubComponent,
        SectionLoaderStubComponent,
        LoaderComponent
      ],
      providers: [
        { provide: SetupConfigProvider, useClass: MockSetupConfigProvider },
        ConfigService,
        GlobalStateService,
        { provide: PaymentFailureService, useValue: paymentFailureService },
        { provide: Router, useValue: router }
      ],
      schemas: [NO_ERRORS_SCHEMA]
    })
      .compileComponents()
      .then(() => {
        fixture = TestBed.createComponent(MobileDirectDebitComponent);
        comp = fixture.componentInstance;
        debugElement = fixture.debugElement;
        spyOn(Logger, 'log');
      })
      .catch((error: any) => {
        console.error(
          'Failed to initialize Test Bed for Credit Debit Component: ' + error
        );
      });
  }));

  it('should instantiate the component', () => {
    expect(comp).toBeDefined();
    fixture.detectChanges();
  });

  it('should show the Direct Debit Saved Accounts Component first when saved accounts are present', () => {
    fixture.detectChanges();
    expect(comp.views['savedAccounts']).toEqual(
      true,
      'Should be selected by default'
    );
    expect(comp.views['newAccount']).toEqual(
      false,
      'Add new account should be hidden'
    );
  });

  it('should show the Add New Account Component when no saved accounts are present', () => {
    let setupConfig = TestBed.get(SetupConfigProvider);
    spyOn(setupConfig, 'getSavedPaymentHandles').and.returnValue([]);
    fixture.detectChanges();
    expect(comp.views['newAccount']).toEqual(
      true,
      'Add new account should be seen'
    );
    expect(comp.views['savedAccounts']).toEqual(false, 'Should be hidden');
  });

  it('should show add new account functionality in payment flow', () => {
    comp.savedAccountsCount = 1;
    comp.isPayOut = false;
    fixture.detectChanges();
    const account = fixture.debugElement.query(By.css('#add-new-card'));
    expect(account).toBeDefined();
  });

  it('should subscribe to Saved Customer Details and update the view on receiving configuration', () => {
    let setupConfig: MockSetupConfigProvider = TestBed.get(SetupConfigProvider);
    let spyObj = spyOn(setupConfig, 'getSavedPaymentHandles').and.returnValue(
      []
    );
    fixture.detectChanges();
    expect(comp.savedAccounts.length).toEqual(
      0,
      'No accounts should be present'
    );
    spyObj.and.callThrough();
    setupConfig.simulateSavedCustomerDetailsHttpCall();
    fixture.detectChanges();
    expect(comp.savedAccounts.length).not.toEqual(
      0,
      'Saved accounts should be received by the component'
    );
  });

  it('should show the Add New account and hide saved accounts on clicking icon to expand Add New account', () => {
    fixture.detectChanges();
    let showAddNewAccountDebugElement = debugElement.queryAll(
      By.css('div.card-header')
    )[1];
    click(showAddNewAccountDebugElement);
    fixture.detectChanges();
    expect(comp.views['newAccount']).toEqual(
      true,
      'Add new Account should be seen'
    );
    expect(comp.views['savedAccounts']).toEqual(false, 'Should be hidden');
    let showUsedAccountsDebugElement = debugElement.queryAll(
      By.css('div.card-header')
    )[0];
    click(showUsedAccountsDebugElement);
    fixture.detectChanges();
    expect(comp.views['savedAccounts']).toEqual(true, 'Should be selected.');
    expect(comp.views['newAccount']).toEqual(
      false,
      'Add new Account should be hidden'
    );
  });
});

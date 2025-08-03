import { CommonModule } from '@angular/common';
import {
  Component,
  DebugElement,
  EventEmitter,
  Input,
  NO_ERRORS_SCHEMA,
  Output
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
import { CreditDebitComponent } from './credit-debit-cards.component';

class MockSetupConfigProvider {
  payout: boolean;
  savedCustomerDetailsSubject = new Subject<void>();
  merchantConfigDetailsSubject = new Subject<void>();
  checkoutErrorSubject = new Subject<void>();
  savedCustomerDetails$ = this.savedCustomerDetailsSubject.asObservable();
  merchantConfigDetails$ = this.merchantConfigDetailsSubject.asObservable();
  checkoutError$ = this.checkoutErrorSubject.asObservable();
  accountConfiguration: any = {
    allowOnlySavedCardsForWithdrawl: false,
    allowOnlySavedDebitCardForWithdrawl: false,
    threeDsVersionConfig: {
      MC: 'THREE_D_S_TWO',
      MD: 'SKIP_3DS',
      VI: 'THREE_D_S_TWO'
    }
  };
  merchantConfiguration = {
    maxNoOfSavedCards: 99,
    isAutoSave: false,
    isRemoveDeleteButton: false,
    isAllowOnlySavedCardsForWithdraw: false
  };
  simulateSavedCustomerDetailsHttpCall() {
    this.savedCustomerDetailsSubject.next();
  }
  cardsList: any = {
    mastercard: {
      name: 'mastercard',
      code: 'MC',
      src: 'assets/images/card-types/master-card.svg'
    },
    visa: {
      name: 'visa',
      code: 'VI',
      src: 'assets/images/card-types/visa.svg'
    },
    maestro: {
      name: 'maestro',
      code: 'MD',
      src: 'assets/images/card-types/maestro.svg'
    }
  };
  simulateCheckoutError() {
    this.checkoutErrorSubject.next();
  }

  fetchCustomerDetails() {
    this.simulateSavedCustomerDetailsHttpCall();
  }

  isSavePaymentHandlesLoaded() {
    return false;
  }

  getSavedPaymentHandles() {
    return [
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
          cardType: 'VI',
          cardCategory: 'DEBIT',
          holderName: 'TEST CUSTOMER'
        },
        billingAddressId: '6a275b7c-6f11-4ed1-ae77-21071724574a'
      }
    ];
  }
}

@Component({ selector: 'app-used-credit-debit-cards', template: '' })
class UsedCreditDebitCardStubComponent {
  @Input() savedCards: SavedPaymentHandle[];
}

@Component({ selector: 'app-add-new-credit-debit-card', template: '' })
class AddNewCreditDebitCardStubComponent {
  @Output() showBinWarning: EventEmitter<boolean> = new EventEmitter();
}

let comp: CreditDebitComponent;
let fixture: ComponentFixture<CreditDebitComponent>;
let debugElement: DebugElement;

@Component({ selector: 'app-section-loader', template: '' })
class SectionLoaderStubComponent {}

describe('Credit Debit Cards Component', () => {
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
        CreditDebitComponent,
        UsedCreditDebitCardStubComponent,
        AddNewCreditDebitCardStubComponent,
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
        fixture = TestBed.createComponent(CreditDebitComponent);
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

  it('should show the Used Credit Debit Card Component first when saved cards are present', () => {
    fixture.detectChanges();
    expect(comp.views['savedCards']).toEqual(
      true,
      'Should be selected by default'
    );
    expect(comp.views['newCard']).toEqual(
      false,
      'Add new card should be hidden'
    );
  });

  it('should show the Add New Card Component when no saved cards are present', () => {
    let setupConfig = TestBed.get(SetupConfigProvider);
    spyOn(setupConfig, 'getSavedPaymentHandles').and.returnValue([]);
    fixture.detectChanges();
    expect(comp.views['newCard']).toEqual(true, 'Add new card should be seen');
    expect(comp.views['savedCards']).toEqual(false, 'Should be hidden');
  });

  it('should show add new card functionality in payout when isAllowOnlySavedCardsForWithdraw is false', () => {
    comp.savedCardsCount = 1;
    comp.isPayOut = true;
    fixture.detectChanges();
    const card = fixture.debugElement.query(By.css('#add-new-card'));
    expect(card).toBeDefined();
  });

  it('should hide add new card functionality in payout when isAllowOnlySavedCardsForWithdraw is true ', () => {
    let setupConfig: MockSetupConfigProvider = TestBed.get(SetupConfigProvider);
    comp.savedCardsCount = 1;
    comp.isPayOut = true;
    setupConfig.accountConfiguration.allowOnlySavedCardsForWithdrawl = true;
    setupConfig.payout = true;
    fixture.detectChanges();
    const card = fixture.debugElement.query(By.css('#add-new-card'));
    expect(card).toBeNull();
  });

  it('should show add new card functionality in payment flow', () => {
    let setupConfig: MockSetupConfigProvider = TestBed.get(SetupConfigProvider);
    comp.savedCardsCount = 1;
    comp.isPayOut = false;
    setupConfig.merchantConfiguration.maxNoOfSavedCards = 3;
    fixture.detectChanges();
    const card = fixture.debugElement.query(By.css('#add-new-card'));
    expect(card).toBeDefined();
  });

  it(
    'should hide add new card functionality in payment flow when ' +
      ' savedCardsCount greaterthan or equal to maxNoOfSavedCards',
    () => {
      let setupConfig: MockSetupConfigProvider =
        TestBed.get(SetupConfigProvider);
      comp.savedCardsCount = 1;
      comp.isPayOut = false;
      setupConfig.merchantConfiguration.maxNoOfSavedCards = 0;
      fixture.detectChanges();
      const card = fixture.debugElement.query(By.css('#add-new-card'));
      expect(card).toBeNull();
    }
  );

  it('should subscribe to Saved Customer Details and update the view on receiving configuration', () => {
    let setupConfig: MockSetupConfigProvider = TestBed.get(SetupConfigProvider);
    let spyObj = spyOn(setupConfig, 'getSavedPaymentHandles').and.returnValue(
      []
    );
    fixture.detectChanges();
    expect(comp.savedCards.length).toEqual(0, 'No cards should be present');
    spyObj.and.callThrough();
    setupConfig.simulateSavedCustomerDetailsHttpCall();
    fixture.detectChanges();
    expect(comp.savedCards.length).not.toEqual(
      0,
      'Saved cards should be received by the component'
    );
  });

  it('should show the Add New Card and hide Used Cards on clicking icon to expand Add New Card', () => {
    let setupConfig: MockSetupConfigProvider = TestBed.get(SetupConfigProvider);
    setupConfig.accountConfiguration.allowOnlySavedCardsForWithdrawl = false;
    fixture.detectChanges();
    let showAddNewCardDebugElement = debugElement.queryAll(
      By.css('div.card-header')
    )[1];
    click(showAddNewCardDebugElement);
    fixture.detectChanges();
    expect(comp.views['newCard']).toEqual(true, 'Add new card should be seen');
    expect(comp.views['savedCards']).toEqual(false, 'Should be hidden');
    let showUsedCardsDebugElement = debugElement.queryAll(
      By.css('div.card-header')
    )[0];
    click(showUsedCardsDebugElement);
    setupConfig.accountConfiguration.allowOnlySavedCardsForWithdrawl = true;
    fixture.detectChanges();
    expect(comp.views['savedCards']).toEqual(true, 'Should be selected.');
    expect(comp.views['newCard']).toEqual(
      false,
      'Add new card should be hidden'
    );
  });
});

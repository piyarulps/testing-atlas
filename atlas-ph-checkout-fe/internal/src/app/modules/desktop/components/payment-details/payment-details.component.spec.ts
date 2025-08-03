import {
  Component,
  DebugElement,
  Input,
  NO_ERRORS_SCHEMA
} from '@angular/core';
import {
  async,
  ComponentFixture,
  fakeAsync,
  TestBed,
  tick
} from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Subject } from 'rxjs';
import { Logger } from '../../../../../../../utils';
import { EventService } from '../../../../services/event.service';
import { WhitelabellingService } from '../../../../services/whitelabelling.service';
import { GlobalStateService } from './../../../../../services/global-state.service';
import { ConfigService } from './../../../../services/config.service';
import { SetupConfigProvider } from './../../../../services/setup-config.provider';
import { UtilService } from './../../../../services/util.service';
import { click } from './../../../../test-helpers/testing-utils';
import { PaymentDetailsComponent } from './payment-details.component';

class MockSetupConfigProvider {
  merchantConfiguration = {
    maxNoOfSavedCards: 99,
    isAutoSave: false,
    isRemoveDeleteButton: false,
    isAllowOnlySavedCardsForWithdraw: false
  };

  custompaymentOptions = [
    {
      name: 'Lorem Bank',
      logoUrl:
        'https://www.atlas.com/typo3conf/ext/theme/Resources/Public/Template/assets/images/b2b-logos/logo-colour-white.svg',
      testToDisplay: 'Pay me be happy'
    },
    {
      name: 'Ipsum Bank',
      logoUrl:
        'https://www.atlas.com/typo3conf/ext/theme/Resources/Public/Template/assets/images/b2b-logos/logo-colour-white.svg',
      testToDisplay: 'Hehehehehe hola estoy ento'
    }
  ];

  paymentMethodsConfig = {};
  paymentMethodDetails = {
    paysafecash: {
      consumerId: '123456'
    },
    paysafecard: {
      consumerId: '123456'
    },
    sightline: {
      consumerId: '123456'
    },
    vippreferred: {
      consumerId: '123456'
    },
    skrill: {
      consumerId: '123456'
    },
    neteller: {
      consumerId: '123456'
    },
    instantach: {
      consumerId: 'abc@atlas.com',
      emailSubject: 'Payout for XYZ',
      emailMessage: 'Note for email here',
      paymentId: '12312321'
    },
    paypal: {
      consumerId: 'abc@atlas.com',
      recipientType: 'EMAIL'
    }
  };
  currency = 'USD';
  payout = false;

  configurationReceivedSubject = new Subject<void>();
  configurationReceived$ = this.configurationReceivedSubject.asObservable();
  savedCustomerDetailsSubject = new Subject<void>();
  savedCustomerDetails$ = this.savedCustomerDetailsSubject.asObservable();

  getSavedPaymentHandles(): any[] {
    return [];
  }

  simulatemerchantConfigHttpCall() {
    this.merchantConfiguration = {
      maxNoOfSavedCards: 99,
      isAutoSave: false,
      isRemoveDeleteButton: false,
      isAllowOnlySavedCardsForWithdraw: true
    };
  }

  simulateCustomerInfoHttpCall() {
    this.savedCustomerDetailsSubject.next();
  }

  simulatePaymentMethodsHttpCall() {
    this.paymentMethodsConfig = {
      paymentMethods: [
        {
          paymentMethod: 'Card',
          currency: 'USD'
        },
        {
          paymentMethod: 'Skrill',
          currency: 'USD'
        },
        {
          paymentMethod: 'Neteller',
          currency: 'USD'
        },
        {
          paymentMethod: 'Paysafecard',
          currency: 'USD'
        },
        {
          paymentMethod: 'Paysafecash',
          currency: 'USD'
        },
        {
          paymentMethod: 'VIPPREFERRED',
          currency: 'USD'
        },
        {
          paymentMethod: 'SIGHTLINE',
          currency: 'USD'
        },
        {
          paymentMethod: 'INSTANTACH',
          currency: 'USD'
        },
        {
          paymentMethod: 'PAYPAL',
          currency: 'USD'
        }
      ]
    };
    this.configurationReceivedSubject.next();
  }
}

@Component({ selector: 'app-credit-debit-cards', template: '' })
class AddNewCreditDebitCardStubComponent {}

@Component({ selector: 'app-skrill', template: '' })
class SkrillStubComponent {
  @Input()
  paymentHandle: any;
}

@Component({ selector: 'app-neteller', template: '' })
class NetellerStubComponent {
  @Input()
  isDirectRedirect: boolean;
}

@Component({ selector: 'app-paysafecard', template: '' })
class PaysafeCardStubComponent {
  @Input()
  paymentHandle: any;
}

@Component({ selector: 'app-paysafecash', template: '' })
class PaysafeCashStubComponent {
  @Input()
  paymentHandle: any;
}

@Component({ selector: 'app-sightline', template: '' })
class SightlineStubComponent {
  @Input()
  paymentHandle: any;
}

@Component({ selector: 'app-vippreferred', template: '' })
class VippreferredStubComponent {
  @Input()
  paymentHandle: any;
}

@Component({ selector: 'app-instantach', template: '' })
class InstantACHStubComponent {
  @Input()
  paymentHandle: any;
}

@Component({ selector: 'app-section-loader', template: '' })
class AppSectionLoaderStubComponent {}

let comp: PaymentDetailsComponent;
let fixture: ComponentFixture<PaymentDetailsComponent>;
let debugElement: DebugElement;
let setupConfigService: MockSetupConfigProvider;

describe('Payment Details Component', () => {
  let whitelabelService = {
    getwhitelabelImages: () => {},
    getwhitelabelOffers: () => {},
    getwhitelabelContent: () => {},
    getCustomPaymentOptions: ([]) => setupConfigService.custompaymentOptions
  };

  let configService = {
    constructLogDetails: () => {}
  };
  let logSpy: jasmine.Spy;

  let globalService = {
    deletedPaymentHandlesIds: () => {},
    getDeletedPaymentHandleIds: () => {}
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [
        PaymentDetailsComponent,
        AddNewCreditDebitCardStubComponent,
        SkrillStubComponent,
        NetellerStubComponent,
        PaysafeCardStubComponent,
        PaysafeCashStubComponent,
        SightlineStubComponent,
        VippreferredStubComponent,
        InstantACHStubComponent,
        AppSectionLoaderStubComponent
      ],
      providers: [
        UtilService,
        EventService,
        { provide: SetupConfigProvider, useClass: MockSetupConfigProvider },
        { provide: ConfigService, useValue: configService },
        { provide: GlobalStateService, useValue: globalService },
        { provide: WhitelabellingService, useValue: whitelabelService }
      ],
      schemas: [NO_ERRORS_SCHEMA]
    })
      .compileComponents()
      .then((res) => {
        fixture = TestBed.createComponent(PaymentDetailsComponent);
        debugElement = fixture.debugElement;
        comp = fixture.componentInstance;
        logSpy = spyOn(Logger, 'log').and.stub();
      })
      .catch((error) => {
        console.log(
          'Error while initializing Test Bed for Payment Details Component'
        );
        console.log(error);
      });
  }));

  it('should instantiate the component', () => {
    expect(comp).toBeDefined();
    fixture.detectChanges();
  });

  it('should show all the Payment Methods after Receiving it from the Subscription.', fakeAsync(() => {
    setupConfigService = TestBed.get(SetupConfigProvider);
    fixture.detectChanges();
    expect(comp.paymentMethods.length).toEqual(
      0,
      'No Payment Methods should have been populated'
    );
    setupConfigService.simulatePaymentMethodsHttpCall();
    tick();
    setupConfigService.simulateCustomerInfoHttpCall();
    tick();
    fixture.detectChanges();
    expect(comp.paymentMethods.length).toEqual(
      9,
      'Payment Methods should now be populated'
    );
    const paymentTabsRendered = debugElement.queryAll(
      By.css('li.payment-methods')
    );
    expect(paymentTabsRendered.length).toEqual(
      9,
      '9 List Elements should have been rendered'
    );
  }));

  it('should enable isDirectRedirect', fakeAsync(() => {
    setupConfigService = TestBed.get(SetupConfigProvider);
    fixture.detectChanges();
    setupConfigService.merchantConfiguration = {
      maxNoOfSavedCards: 99,
      isAutoSave: false,
      isRemoveDeleteButton: false,
      isAllowOnlySavedCardsForWithdraw: true,
      isDirectRedirect: true
    } as any;
    comp.paymentMethods = [
      {
        id: 'paysafecash'
      }
    ];
    fixture.detectChanges();
    comp.isNullorUndefined(null);
  }));

  it('should call arrangesavedcards after Subscription.', fakeAsync(() => {
    setupConfigService = TestBed.get(SetupConfigProvider);
    fixture.detectChanges();
    setupConfigService.simulatemerchantConfigHttpCall();
    setupConfigService.simulateCustomerInfoHttpCall();
    comp.isPayOut = true;
    tick();
    fixture.detectChanges();
    expect(comp.arrangeSavedCards).toHaveBeenCalledTimes(1);
  }));

  it('should hide cards on left if saved cards are zero', fakeAsync(() => {
    setupConfigService = TestBed.get(SetupConfigProvider);
    setupConfigService.payout = true;
    fixture.detectChanges();
    setupConfigService.simulatePaymentMethodsHttpCall();
    tick();
    setupConfigService.simulatemerchantConfigHttpCall();
    tick();
    setupConfigService.simulateCustomerInfoHttpCall();
    tick();
    fixture.detectChanges();
    expect(comp.showCardOnLeft).toEqual(true);
    const card = fixture.debugElement.queryAll(By.css('#tab0card'));
    expect(card).toBeDefined();
  }));

  it('should remove payment methods having invalid configuration that is being sent through setupOptions', fakeAsync(() => {
    setupConfigService = TestBed.get(SetupConfigProvider);
    setupConfigService.paymentMethodDetails = {} as any;
    fixture.detectChanges();
    expect(comp.paymentMethods.length).toEqual(
      0,
      'No Payment Methods should have been populated'
    );
    setupConfigService.simulatePaymentMethodsHttpCall();
    tick();
    fixture.detectChanges();
    expect(comp.paymentMethods.length).toEqual(
      6,
      'Payment Methods should now be populated without Paysafecash, Paysafecard, vippreferred and sightline'
    );
    expect(logSpy.calls.count()).toEqual(3);
  }));

  it('should remove instantach when payout is true and no configuration has been provided in setupOptions', fakeAsync(() => {
    setupConfigService = TestBed.get(SetupConfigProvider);
    delete setupConfigService.paymentMethodDetails['instantach'];
    setupConfigService.payout = true;
    fixture.detectChanges();
    expect(comp.paymentMethods.length).toEqual(
      0,
      'No Payment Methods should have been populated'
    );
    setupConfigService.simulatePaymentMethodsHttpCall();
    tick();
    fixture.detectChanges();
    expect(comp.paymentMethods.length).toEqual(
      6,
      'Instant ach should not have been populated.'
    );
    expect(logSpy.calls.count()).toEqual(1);
  }));

  it('should show all the Payment Methods if it has already been fetched', fakeAsync(() => {
    setupConfigService = TestBed.get(SetupConfigProvider);
    setupConfigService.simulatePaymentMethodsHttpCall();
    tick();
    fixture.detectChanges();
    setupConfigService.simulateCustomerInfoHttpCall();
    tick();
    fixture.detectChanges();
    expect(comp.paymentMethods.length).toEqual(
      9,
      'Payment Methods should now be populated'
    );
    const paymentTabsRendered = debugElement.queryAll(
      By.css('li.payment-methods')
    );
    expect(paymentTabsRendered.length).toEqual(
      9,
      '8 List Elements should have been rendered'
    );
  }));

  it('should show Individual Payment Methods on selecting it', fakeAsync(() => {
    setupConfigService = TestBed.get(SetupConfigProvider);
    setupConfigService.simulatePaymentMethodsHttpCall();
    tick();
    fixture.detectChanges();
    setupConfigService.simulateCustomerInfoHttpCall();
    tick();
    fixture.detectChanges();
    clickPaymentMethod('Cards Component', 'app-credit-debit-cards', 0);
    clickPaymentMethod('VIP Preferred Component', 'app-vippreferred', 1);
    clickPaymentMethod('Sightline Component', 'app-sightline', 2);
    clickPaymentMethod('Skrill Component', 'app-skrill', 3);
    clickPaymentMethod('InstantACH Component', 'app-instantach', 4);
    clickPaymentMethod('Neteller Component', 'app-neteller', 5);
    clickPaymentMethod('PaysafeCard Component', 'app-paysafecard', 6);
    clickPaymentMethod('PaysafeCash Component', 'app-paysafecash', 7);
  }));

  it('should show only compatible Payment methods for Payout Checkout', fakeAsync(() => {
    setupConfigService = TestBed.get(SetupConfigProvider);
    setupConfigService.payout = true;
    setupConfigService.simulatePaymentMethodsHttpCall();
    tick();
    fixture.detectChanges();
    setupConfigService.simulateCustomerInfoHttpCall();
    tick();
    fixture.detectChanges();
    expect(comp.paymentMethods.length).toEqual(
      7,
      'Only compatible payment method should be populated'
    );
    const paymentTabsRendered = debugElement.queryAll(
      By.css('li.payment-methods')
    );
    expect(paymentTabsRendered.length).toEqual(
      7,
      '6 List Element should have been rendered'
    );
    expect(comp.paymentMethods[0].name.toLowerCase()).toEqual('card');
    expect(comp.paymentMethods[1].name.toLowerCase()).toEqual('vippreferred');
    expect(comp.paymentMethods[2].name.toLowerCase()).toEqual('play+');
    expect(comp.paymentMethods[3].name.toLowerCase()).toEqual('skrill');
    expect(comp.paymentMethods[6].name.toLowerCase()).toEqual('paypal');
  }));
});

function clickPaymentMethod(
  componentName: string,
  selector: string,
  index: number
) {
  let paymentComponent = debugElement.query(By.css(selector));
  expect(paymentComponent).toBeNull(
    componentName + " shouldn't have been rendered without clicking it"
  );
  let paymentSelectionClickButton = debugElement.queryAll(
    By.css('li.payment-methods')
  )[index];
  click(paymentSelectionClickButton);
  fixture.detectChanges();
  paymentComponent = debugElement.query(By.css(selector));
  expect(paymentComponent).not.toBeNull(
    componentName + ' should have been rendered.'
  );
}

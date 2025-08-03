import { CommonModule } from '@angular/common';
import { Component, DebugElement, Input } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { ConfigService } from '../../../../services/config.service';
import { EventService } from '../../../../services/event.service';
import { PaymentHandleService } from '../../../../services/payment-handle.service';
import { SetupConfigProvider } from '../../../../services/setup-config.provider';
import { UtilService } from '../../../../services/util.service';
import { click } from '../../../../test-helpers/testing-utils';
import * as utils from '../../../../utils/direct-debit.utils';
import { DirectDebitNewAccountComponent } from '../direct-debit-new-account/direct-debit-new-account.component';
import { DirectDebitEditAccountComponent } from './direct-debit-edit-account.component';
import { of } from 'rxjs/internal/observable/of';
import { throwError } from 'rxjs';

const ACCOUNT = {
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
};

class MockSetupConfigProvider {
  payout: boolean;
  directDebitType = 'ACH';
  replacePaymentHandle() {}
}

@Component({
  selector: 'app-direct-debit-new-account',
  template: '',
  providers: [
    {
      provide: DirectDebitNewAccountComponent,
      useClass: DirectDebitNewAccountStubComponent
    }
  ]
})
class DirectDebitNewAccountStubComponent {
  @Input() account: any;
  isInputValid() {
    return true;
  }
  paymentMethod: 'ACH';
  directDebitFields: ['accountType', 'routingNumber'];
  accountForm: {};
}

@Component({ selector: 'app-message-bar', template: '' })
class MessageBarStubComponent {}

let comp: DirectDebitEditAccountComponent;
let fixture: ComponentFixture<DirectDebitEditAccountComponent>;
let debugElement: DebugElement;

describe('Direct Debit Edit Account Component', () => {
  let paymentHandleService = {
    editSavedPaymentHandle() {},
    setBillingAddress() {}
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [CommonModule, ReactiveFormsModule],
      declarations: [
        DirectDebitEditAccountComponent,
        DirectDebitNewAccountStubComponent,
        MessageBarStubComponent
      ],
      providers: [
        { provide: SetupConfigProvider, useClass: MockSetupConfigProvider },
        ConfigService,
        UtilService,
        EventService,
        { provide: PaymentHandleService, useValue: paymentHandleService }
      ]
    })
      .compileComponents()
      .then(() => {
        fixture = TestBed.createComponent(DirectDebitEditAccountComponent);
        comp = fixture.componentInstance;
        comp.account = ACCOUNT;
        comp.newAccountComponent = TestBed.createComponent(
          DirectDebitNewAccountStubComponent
        ).componentInstance as any;
        debugElement = fixture.debugElement;
      })
      .catch((error: any) => {
        console.error(
          'Failed to initialize Test Bed for Edit Direct Debit Component: ' +
            error
        );
      });
  }));

  it('should instantiate the component', () => {
    expect(comp).toBeDefined();
    fixture.detectChanges();
  });

  it('should be able to save edit details', () => {
    fixture.detectChanges();
    const paymentHandleInjectedService = TestBed.get(PaymentHandleService);
    const paymentHandleServiceSpy = spyOn(
      paymentHandleInjectedService,
      'editSavedPaymentHandle'
    ).and.returnValue(of({}));
    const replacePaymentHandleSpy = spyOn(
      TestBed.get(SetupConfigProvider),
      'replacePaymentHandle'
    );
    const emitOkSpy = spyOn(comp.ok, 'emit');
    const getPayloadDataSpy = spyOn(utils, 'getPayloadData').and.returnValue(
      {}
    );
    const payDebugElement = debugElement.queryAll(By.css('button'))[1];

    click(payDebugElement);
    expect(getPayloadDataSpy).toHaveBeenCalled();
    expect(paymentHandleServiceSpy).toHaveBeenCalled();
    expect(replacePaymentHandleSpy).toHaveBeenCalled();
    expect(emitOkSpy).toHaveBeenCalled();
  });

  it('should be able to handle edit failure', () => {
    fixture.detectChanges();
    const paymentHandleInjectedService = TestBed.get(PaymentHandleService);
    const paymentHandleServiceSpy = spyOn(
      paymentHandleInjectedService,
      'editSavedPaymentHandle'
    ).and.returnValue(throwError('network error'));
    const handleErrorsSpy = spyOn(TestBed.get(UtilService), 'handleErrors');
    const getPayloadDataSpy = spyOn(utils, 'getPayloadData').and.returnValue(
      {}
    );
    const payDebugElement = debugElement.queryAll(By.css('button'))[1];
    click(payDebugElement);

    paymentHandleServiceSpy.and.returnValue(of({}));
    click(payDebugElement);
    expect(getPayloadDataSpy).toHaveBeenCalled();
    expect(paymentHandleServiceSpy).toHaveBeenCalled();
    expect(handleErrorsSpy).toHaveBeenCalled();
  });
});

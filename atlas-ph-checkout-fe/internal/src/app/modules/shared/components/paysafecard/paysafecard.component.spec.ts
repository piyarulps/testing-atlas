import { DebugElement } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { CommunicationProvider } from '../../../../services/communication.provider';
import { ConfigService } from '../../../../services/config.service';
import { PaymentHandleService } from '../../../../services/payment-handle.service';
import { RedirectionHandlerService } from '../../../../services/redirection-handler.service';
import { SetupConfigProvider } from '../../../../services/setup-config.provider';
import { click } from '../../../../test-helpers/testing-utils';
import { EventData, EventService } from './../../../../services/event.service';
import { PaymentFailureService } from './../../../../services/payment-failure.service';
import { PaysafeCardComponent } from './paysafecard.component';

const TEST_CASES_FOR = 'PaysafeCardComponent';

describe(TEST_CASES_FOR, () => {
  let comp: PaysafeCardComponent;
  let fixture: ComponentFixture<PaysafeCardComponent>;
  let debugElement: DebugElement;

  let communication = {
    sendPaymentHandlePayable: () => {}
  };
  let paymentHandleService = {
    isValidAmount: true,
    createApmPaymentHandle: () => {},
    setBillingAddress: () => {}
  };
  let redirectionHandleService = {
    handleRedirectFlow: () => {}
  };
  let setupConfig = {
    paymentMethodDetails: {
      paysafecard: {
        consumerId: '123456'
      }
    },
    billingAddress: {}
  };
  let router = {
    navigate: () => {}
  };
  let paymentFailureService = {
    heading: '',
    message: ''
  };

  let createApmPaymentHandleSpy: jasmine.Spy;
  let setBillingAddressSpy: jasmine.Spy;
  let handleRedirectFlowSpy: jasmine.Spy;
  let sendPaymentHandlePayableSpy: jasmine.Spy;
  let navigateSpy: jasmine.Spy;

  beforeEach(async(() => {
    createApmPaymentHandleSpy = spyOn(
      paymentHandleService,
      'createApmPaymentHandle'
    );
    setBillingAddressSpy = spyOn(paymentHandleService, 'setBillingAddress');
    handleRedirectFlowSpy = spyOn(
      redirectionHandleService,
      'handleRedirectFlow'
    );
    sendPaymentHandlePayableSpy = spyOn(
      communication,
      'sendPaymentHandlePayable'
    );
    navigateSpy = spyOn(router, 'navigate');

    TestBed.configureTestingModule({
      declarations: [PaysafeCardComponent],
      providers: [
        { provide: PaymentHandleService, useValue: paymentHandleService },
        { provide: SetupConfigProvider, useValue: setupConfig },
        { provide: CommunicationProvider, useValue: communication },
        {
          provide: RedirectionHandlerService,
          useValue: redirectionHandleService
        },
        { provide: Router, useValue: router },
        { provide: PaymentFailureService, useValue: paymentFailureService },
        EventService,
        ConfigService
      ]
    })
      .compileComponents()
      .then(() => {
        fixture = TestBed.createComponent(PaysafeCardComponent);
        debugElement = fixture.debugElement;
        comp = fixture.componentInstance;
        fixture.detectChanges();
      })
      .catch((err) => {
        console.log(`${TEST_CASES_FOR} is failed with error`, err.stack);
      });
  }));

  it('should be created successfully', () => {
    expect(comp).toBeDefined();
    expect(
      debugElement.query(By.css('button')).nativeElement.textContent.trim()
    ).toEqual('Proceed to Pay');
  });

  it('should send appropriate payment Handle data to Payment Handle Service', () => {
    createApmPaymentHandleSpy.and.returnValue(
      of({ action: 'REDIRECT' })
    );
    clickOnPay();
    const paymentHandle = {
      paymentType: 'PAYSAFECARD',
      paysafecard: {
        consumerId: '123456'
      }
    };
    expect(setBillingAddressSpy.calls.count()).toEqual(1);
    expect(setBillingAddressSpy.calls.argsFor(0)[0]).toEqual({});
    expect(createApmPaymentHandleSpy.calls.count()).toEqual(1);
    expect(createApmPaymentHandleSpy.calls.first().args[0]).toEqual(
      paymentHandle
    );
  });

  it('should redirect to failure page on a failed payment handle creation call', () => {
    createApmPaymentHandleSpy.and.returnValue(of(new Error()));
    clickOnPay();
    expect(navigateSpy).toHaveBeenCalledWith(['/desktop/failure']);
  });

  it('should call redirect handler service on receiving redirect link', () => {
    createApmPaymentHandleSpy.and.returnValue(
      of({ action: 'REDIRECT' })
    );
    clickOnPay();
    expect(handleRedirectFlowSpy.calls.count()).toEqual(1);
    expect(handleRedirectFlowSpy.calls.argsFor(0)[0]).toEqual({
      action: 'REDIRECT'
    });
    expect(handleRedirectFlowSpy.calls.argsFor(0)[3].paymentType).toEqual(
      'PAYSAFECARD'
    );
    expect(handleRedirectFlowSpy.calls.argsFor(0)[4]).toEqual(true);
  });

  it('should send payment handle to communication provider on successful redirect authentication', () => {
    createApmPaymentHandleSpy.and.returnValue(
      of({ action: 'REDIRECT' })
    );
    handleRedirectFlowSpy.and.callFake(
      (
        paymentHandle: any,
        successCallback: Function,
        failureCallback: Function,
        data: EventData
      ) => successCallback()
    );
    clickOnPay();
    expect(sendPaymentHandlePayableSpy.calls.count()).toEqual(1);
    expect(sendPaymentHandlePayableSpy.calls.argsFor(0)[1]).toEqual({
      action: 'REDIRECT'
    });
  });

  it('should invoke failure function on failed redirect authentication', () => {
    createApmPaymentHandleSpy.and.returnValue(
      of({ action: 'REDIRECT' })
    );
    handleRedirectFlowSpy.and.callFake(
      (
        paymentHandle: any,
        successCallback: Function,
        failureCallback: Function,
        data: EventData
      ) => failureCallback()
    );
    clickOnPay();
    expect(sendPaymentHandlePayableSpy.calls.count()).toEqual(0);
    expect(comp.loading).toEqual(false);
  });

  it('should disable pay button when amount is not valid', () => {
    const paymentHandleInjectedService = TestBed.get(PaymentHandleService);
    paymentHandleInjectedService.isValidAmount = false;
    fixture.detectChanges();
    const payButtonDebugElement = fixture.debugElement.query(By.css('button'));
    expect(payButtonDebugElement.nativeElement.disabled).toEqual(true);
  });

  function clickOnPay() {
    let payButtonDebugElement = debugElement.query(By.css('button'));
    click(payButtonDebugElement);
    fixture.detectChanges();
  }
});

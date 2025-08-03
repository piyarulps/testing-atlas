import { DebugElement } from '@angular/core';
import {
  async,
  ComponentFixture,
  fakeAsync,
  TestBed,
  tick
} from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { ConfigService } from '../../../../services/config.service';
import { PaymentFailureService } from '../../../../services/payment-failure.service';
import { PaymentHandleService } from '../../../../services/payment-handle.service';
import { RedirectionHandlerService } from '../../../../services/redirection-handler.service';
import { SetupConfigProvider } from '../../../../services/setup-config.provider';
import { CommunicationProvider } from './../../../../services/communication.provider';
import { EventService } from './../../../../services/event.service';
import { PaypalComponent } from './paypal.component';

const TEST_CASES_FOR = 'PaypalComponent';

describe('PaypalComponent', () => {
  let comp: PaypalComponent;
  let fixture: ComponentFixture<PaypalComponent>;
  let debugElement: DebugElement;
  let communication: CommunicationProvider = <any>{
    sendPaymentHandlePayable: function () {}
  };
  let paymentHandle = <any>{
    createPaymentHandle: function () {},
    setBillingAddress: function () {}
  };
  let setupConfigProvider = <any>{
    billingAddress: {},
    paymentMethodDetails: {
      skrill: {
        consumerId: '',
        emailSubject: '',
        emailMessage: ''
      }
    }
  };
  let redirectionHandler = <any>{
    handleRedirectFlow: function () {}
  };
  let router = {
    navigate: function () {}
  } as any;
  let createPaymentHandleSpy: jasmine.Spy;
  let handleRedirectFlowSpy: jasmine.Spy;
  let sendPaymentHandlePayableSpy: jasmine.Spy;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [PaypalComponent],
      providers: [
        { provide: CommunicationProvider, useValue: communication },
        { provide: PaymentHandleService, useValue: paymentHandle },
        { provide: SetupConfigProvider, useValue: setupConfigProvider },
        { provide: RedirectionHandlerService, useValue: redirectionHandler },
        { provide: Router, useValue: router },
        PaymentFailureService,
        ConfigService,
        EventService
      ]
    })
      .compileComponents()
      .then((res) => {
        fixture = TestBed.createComponent(PaypalComponent);
        debugElement = fixture.debugElement;
        comp = fixture.componentInstance;
        let communicationService = TestBed.get(
          CommunicationProvider
        ) as CommunicationProvider;
        let paymentHandleService = TestBed.get(
          PaymentHandleService
        ) as PaymentHandleService;
        let redirectionHandlerService = TestBed.get(
          RedirectionHandlerService
        ) as RedirectionHandlerService;
        sendPaymentHandlePayableSpy = spyOn(
          communicationService,
          'sendPaymentHandlePayable'
        );
        createPaymentHandleSpy = spyOn(
          paymentHandleService,
          'createPaymentHandle'
        ).and.returnValue(of({ action: 'REDIRECT' }));
        handleRedirectFlowSpy = spyOn(
          redirectionHandlerService,
          'handleRedirectFlow'
        );
      })
      .catch((err) => {
        console.log(debugElement);
        console.log(
          sendPaymentHandlePayableSpy,
          createPaymentHandleSpy,
          handleRedirectFlowSpy
        );
        console.log(`${TEST_CASES_FOR} is failed with error`, err.stack);
      });
  }));

  it('should create', () => {
    expect(comp).toBeTruthy();
  });

  it('should disable the submit button on clicking on it once', () => {
    fixture.detectChanges();
    clickOnPayButton();
    fixture.detectChanges();
    expect(comp.loading).toEqual(true, 'Pay Button should be disabled');
  });

  it('should call the Redirect Service to handle the Success flow', fakeAsync(() => {
    fixture.detectChanges();
    clickOnPayButton();
    tick();
    handleRedirectFlowSpy.calls.mostRecent().args[1]();
    fixture.detectChanges();
    expect(comp.loading).toEqual(true);
    expect(handleRedirectFlowSpy).toHaveBeenCalledTimes(1);
    expect(createPaymentHandleSpy).toHaveBeenCalledTimes(1);
    expect(sendPaymentHandlePayableSpy).toHaveBeenCalledTimes(1);
  }));

  it('should call the Redirect service and accordingly call the Failure function', fakeAsync(() => {
    fixture.detectChanges();
    clickOnPayButton();
    tick();
    handleRedirectFlowSpy.calls.mostRecent().args[2]();
    fixture.detectChanges();
    expect(comp.loading).toEqual(false);
    expect(handleRedirectFlowSpy).toHaveBeenCalledTimes(1);
    expect(createPaymentHandleSpy).toHaveBeenCalledTimes(1);
    expect(sendPaymentHandlePayableSpy).toHaveBeenCalledTimes(0);
  }));

  it('should redirect to failure page on a failed payment handle creation call', () => {
    createPaymentHandleSpy.and.returnValue(throwError(new Error()));
  });

  function clickOnPayButton() {
    let payButtonDebugElement = debugElement.query(By.css('button'));
    payButtonDebugElement.nativeElement.click();
    fixture.detectChanges();
  }
});

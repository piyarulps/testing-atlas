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
import {  of } from 'rxjs';
import { ConfigService } from '../../../../services/config.service';
import { PaymentFailureService } from '../../../../services/payment-failure.service';
import {
  PAYMENT_HANDLE_ACTION_TYPES,
  PaymentHandleService
} from '../../../../services/payment-handle.service';
import { RedirectionHandlerService } from '../../../../services/redirection-handler.service';
import { SetupConfigProvider } from '../../../../services/setup-config.provider';
import { CommunicationProvider } from './../../../../services/communication.provider';
import { EventService } from './../../../../services/event.service';
import { NetellerComponent } from './neteller.component';

const TEST_CASES_FOR = 'NetellerComponent';

describe(TEST_CASES_FOR, () => {
  let comp: NetellerComponent;
  let fixture: ComponentFixture<NetellerComponent>;
  let debugElement: DebugElement;
  let communication: CommunicationProvider = <any>{
    sendPaymentHandlePayable: function () {}
  };
  let paymentHandle = <any>{
    createPaymentHandle: function () {},
    setBillingAddress: function () {}
  };
  let redirectionHandler = <any>{
    handleRedirectFlow: function () {}
  };
  let setupConfigProvider = <any>{
    billingAddress: {},
    paymentMethodDetails: {
      neteller: {
        consumerId: ''
      }
    },
    configurationReceived$: {
      subscribe(callback: Function) {}
    }
  };
  let router = {
    navigate: function () {}
  } as any;
  let createPaymentHandleSpy: jasmine.Spy;
  let handleRedirectFlowSpy: jasmine.Spy;
  let sendPaymentHandlePayableSpy: jasmine.Spy;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [NetellerComponent],
      providers: [
        { provide: CommunicationProvider, useValue: communication },
        { provide: PaymentHandleService, useValue: paymentHandle },
        { provide: RedirectionHandlerService, useValue: redirectionHandler },
        { provide: SetupConfigProvider, useValue: setupConfigProvider },
        { provide: Router, useValue: router },
        PaymentFailureService,
        ConfigService,
        EventService
      ]
    })
      .compileComponents()
      .then((res) => {
        fixture = TestBed.createComponent(NetellerComponent);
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
        ).and.returnValue(
          of({
            action: PAYMENT_HANDLE_ACTION_TYPES.REDIRECT
          })
        );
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

  it('should be created successfully', () => {
    expect(comp).toBeDefined();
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
  }));

  it('should call the create payment handle for direct redirect', fakeAsync(() => {
    fixture.detectChanges();
    comp.isDirectRedirect = true;
    comp.ngOnChanges();
    expect(createPaymentHandleSpy).toHaveBeenCalledTimes(1);
  }));

  function clickOnPayButton() {
    let payButtonDebugElement = debugElement.query(By.css('button'));
    payButtonDebugElement.nativeElement.click();
    fixture.detectChanges();
  }
});

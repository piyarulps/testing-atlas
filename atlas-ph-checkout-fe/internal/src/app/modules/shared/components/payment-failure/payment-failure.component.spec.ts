import { Component, DebugElement } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { CommunicationProvider } from './../../../../services/communication.provider';

import { CheckoutExpiryType } from '../../../../constants/checkout-expiry-type';

import { TranslateModule } from '@ngx-translate/core';
import { ConfigService } from '../../../../services/config.service';
import { EventService } from '../../../../services/event.service';
import { PaymentFailureService } from '../../../../services/payment-failure.service';
import { SetupConfigProvider } from '../../../../services/setup-config.provider';
import { UtilService } from '../../../../services/util.service';
import { click } from '../../../../test-helpers/testing-utils';
import { PaymentFailureComponent } from './payment-failure.component';

const TEST_CASES_FOR = 'PaymentFailureComponent';

@Component({
  selector: 'app-footer',
  template: ''
})
export class FooterComponentStub {}

class ActivatedRouteStub {
  snapshot = {
    url: [{ path: 'expired' }],
    queryParams: {
      expiryType: CheckoutExpiryType
    }
  };
}

describe(TEST_CASES_FOR, () => {
  let comp: PaymentFailureComponent;
  let fixture: ComponentFixture<PaymentFailureComponent>;
  let setupConfig = {
    instanceId: '40b87857-c39d-494e-bd34-c2f61d2d0f44'
  };
  let paymentFailureService = {
    heading: '',
    message: ''
  };
  let debugElement: DebugElement;
  let communicationStub = {
    sendClose: function () {}
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [FooterComponentStub, PaymentFailureComponent],
      imports: [TranslateModule.forRoot({})],
      providers: [
        { provide: ActivatedRoute, useClass: ActivatedRouteStub },
        { provide: SetupConfigProvider, useValue: setupConfig },
        { provide: PaymentFailureService, useValue: paymentFailureService },
        UtilService,
        EventService,
        ConfigService,
        { provide: CommunicationProvider, useValue: communicationStub }
      ]
    })
      .compileComponents()
      .then((res) => {
        fixture = TestBed.createComponent(PaymentFailureComponent);
        debugElement = fixture.debugElement;
        comp = fixture.componentInstance;
      })
      .catch((err) => {
        console.log(`${TEST_CASES_FOR} is failed with error`, err.stack);
      });
  }));

  it('should be created successfully', () => {
    expect(comp).toBeDefined();
  });

  it("should show payment declined heading when route is not 'expired'", () => {
    let activatedRoute = TestBed.get(ActivatedRoute);
    activatedRoute.snapshot.url = [{}];
    activatedRoute.snapshot.queryParams.customMessage = 'undefined';
    // spyOn(activatedRoute.snapshot.paramMap, "get").and.returnValue("undefined");
    comp.setHeadingAndMessage();
    fixture.detectChanges();
    expect(debugElement.query(By.css('h2')).nativeElement.innerText).toEqual(
      comp.FAILURE_HEADING
    );
    expect(debugElement.query(By.css('p')).nativeElement.innerText).toEqual(
      comp.FAILURE_MESSAGE
    );
  });

  it('should copy the ID on clicking copy', () => {
    fixture.detectChanges();
    const copyButtonDebugElement = debugElement.queryAll(By.css('i'))[1];
    click(copyButtonDebugElement.nativeElement);
    fixture.detectChanges();
  });

  it("should show expiry heading and message when payment handle is 'expired'", () => {
    let activatedRoute = TestBed.get(ActivatedRoute);
    activatedRoute.snapshot.url = [{ path: 'expired' }];
    activatedRoute.snapshot.queryParams.expiryType =
      CheckoutExpiryType.paymentHandle;
    comp.setHeadingAndMessage();
    fixture.detectChanges();
    expect(debugElement.query(By.css('h2')).nativeElement.innerText).toEqual(
      comp.EXPIRY_HEADING
    );
    expect(debugElement.query(By.css('p')).nativeElement.innerText).toEqual(
      comp.PAYMENT_HANDLE_EXPIRY_MESSAGE
    );
  });

  it("should show expiry heading and message when saved instrument is 'expired'", () => {
    let activatedRoute = TestBed.get(ActivatedRoute);
    activatedRoute.snapshot.url = [{ path: 'expired' }];
    activatedRoute.snapshot.queryParams.expiryType =
      CheckoutExpiryType.savedInstrument;
    comp.setHeadingAndMessage();
    fixture.detectChanges();
    expect(debugElement.query(By.css('h2')).nativeElement.innerText).toEqual(
      comp.EXPIRY_HEADING
    );
    expect(debugElement.query(By.css('p')).nativeElement.innerText).toEqual(
      comp.EXPIRY_MESSAGE
    );
  });

  it("should show expiry heading and message when idle checkout is 'expired'", () => {
    let activatedRoute = TestBed.get(ActivatedRoute);
    activatedRoute.snapshot.url = [{ path: 'expired' }];
    activatedRoute.snapshot.queryParams.expiryType = CheckoutExpiryType.idle;
    comp.setHeadingAndMessage();
    fixture.detectChanges();
    expect(debugElement.query(By.css('h2')).nativeElement.innerText).toEqual(
      comp.EXPIRY_HEADING
    );
    expect(debugElement.query(By.css('p')).nativeElement.innerText).toEqual(
      comp.EXPIRY_MESSAGE
    );
  });
});

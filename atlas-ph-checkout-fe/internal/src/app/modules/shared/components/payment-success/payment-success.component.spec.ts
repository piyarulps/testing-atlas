import { Component } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { EventService } from './../../../../services/event.service';
import { UtilService } from './../../../../services/util.service';

import { ConfigService } from '../../../../services/config.service';
import { SetupConfigProvider } from '../../../../services/setup-config.provider';
import { CommunicationProvider } from './../../../../services/communication.provider';
import { PaymentSuccessComponent } from './payment-success.component';

const TEST_CASES_FOR = 'PaymentSuccessComponent';

@Component({
  selector: 'app-footer',
  template: ''
})
export class FooterComponentStub {}

class ActivatedRouteStub {
  snapshot = {
    queryParams: {
      customMessage: 'test message'
    }
  };
}

let communicationStub = {
  sendClose: function () {}
};

describe(TEST_CASES_FOR, () => {
  let comp: PaymentSuccessComponent;
  let fixture: ComponentFixture<PaymentSuccessComponent>;
  let setupconfigProvider = {
    displayAmount: 0,
    locale: 'en_US'
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [FooterComponentStub, PaymentSuccessComponent],
      imports: [TranslateModule.forRoot({})],
      providers: [
        { provide: SetupConfigProvider, useValue: setupconfigProvider },
        { provide: ActivatedRoute, useClass: ActivatedRouteStub },
        { provide: CommunicationProvider, useValue: communicationStub },
        ConfigService,
        TranslateService,
        UtilService,
        EventService
      ]
    })
      .compileComponents()
      .then((res) => {
        fixture = TestBed.createComponent(PaymentSuccessComponent);
        comp = fixture.componentInstance;
      })
      .catch((err) => {
        console.log(`${TEST_CASES_FOR} is failed with error`, err);
      });
  }));

  it('should be created successfully', () => {
    expect(comp).toBeDefined();
  });
});

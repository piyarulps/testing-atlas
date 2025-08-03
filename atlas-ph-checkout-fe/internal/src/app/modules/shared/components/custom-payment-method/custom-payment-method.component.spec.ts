import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ConfigService } from './../../../../services/config.service';
import { CustomPaymentMethodComponent } from './custom-payment-method.component';

describe('CustomPaymentMethodComponent', () => {
  let component: CustomPaymentMethodComponent;
  let fixture: ComponentFixture<CustomPaymentMethodComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [CustomPaymentMethodComponent],
      providers: [ConfigService]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CustomPaymentMethodComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

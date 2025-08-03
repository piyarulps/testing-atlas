import { CommonModule } from '@angular/common';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import {
  async,
  ComponentFixture,
  fakeAsync,
  TestBed,
  tick
} from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { of, throwError } from 'rxjs';

import { ConfigService } from '../../../../services/config.service';
import { EventService } from '../../../../services/event.service';
import { PaymentHandleService } from '../../../../services/payment-handle.service';
import { SetupConfigProvider } from '../../../../services/setup-config.provider';
import { UtilService } from '../../../../services/util.service';
import { ExpiryDateComponent } from '../expiry-date/expiry-date.component';
import { EditCardDetailsComponent } from './edit-card-details.component';

describe('EditCardDetailsComponent', () => {
  let fixture: ComponentFixture<EditCardDetailsComponent>;
  let comp: EditCardDetailsComponent;
  let setupConfigProviderStub = {
    billingAddress: null,
    savedAddresses: [
      {
        id: 'id',
        city: 'city',
        country: 'US',
        state: 'CA',
        zip: '111111',
        nickName: 'home',
        street1: 'street1',
        street2: 'street2'
      }
    ],
    replacePaymentHandle: (id: string, data: any) => {}
  } as SetupConfigProvider;
  let paymentHandleServiceStub = {
    setBillingAddress: (address: any) => {},
    editSavedPaymentHandle: (payload: any) => {}
  } as PaymentHandleService;

  let setupConfigProvider: SetupConfigProvider;
  let paymentHandleService: PaymentHandleService;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [EditCardDetailsComponent, ExpiryDateComponent],
      imports: [FormsModule, ReactiveFormsModule, CommonModule],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [
        UtilService,
        EventService,
        ConfigService,
        { provide: SetupConfigProvider, useValue: setupConfigProviderStub },
        { provide: PaymentHandleService, useValue: paymentHandleServiceStub }
      ]
    })
      .compileComponents()
      .catch((err) => {
        console.log(err);
      });
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EditCardDetailsComponent);
    comp = fixture.componentInstance;
    setupConfigProvider = TestBed.get(SetupConfigProvider);
    paymentHandleService = TestBed.get(PaymentHandleService);
  });

  it('Should be defined', () => {
    expect(comp).toBeDefined();
  });

  it('Should not populate card values when card input property value is null', fakeAsync(() => {
    comp.card = null;
    fixture.detectChanges();
    comp.ngOnChanges();
    tick();
    fixture.detectChanges();
    expect(document.getElementById('cardHolderName')).toEqual(null);
  }));

  it('Should populate card values when card input property has a value', fakeAsync(() => {
    comp.card = {
      card: {
        holderName: 'Test',
        cardExpiry: {
          year: 21,
          month: 10
        }
      },
      billingDetailsId: 'id'
    };
    fixture.detectChanges();
    comp.ngOnChanges();
    tick();
    fixture.detectChanges();
    expect(
      (document.getElementById('cardHolderName') as HTMLInputElement).value
    ).toEqual(comp.card.card.holderName);
  }));

  it('ngOnChanges method should arrange address and should build the form', () => {
    comp.card = {
      card: {
        holderName: 'Test',
        cardExpiry: {
          year: 21,
          month: 10
        }
      },
      billingDetailsId: 'id'
    };
    comp.ngOnChanges();
    expect(comp.address).toEqual(setupConfigProvider.savedAddresses[0]);
    expect(setupConfigProvider.billingAddress).toEqual(
      setupConfigProvider.savedAddresses[0]
    );
    comp.card = {
      card: {
        holderName: 'Test',
        cardExpiry: {
          year: 21,
          month: 10
        }
      },
      billingDetails: {
        id: 'id',
        city: 'city',
        country: 'US',
        state: 'CA',
        zip: '111111',
        nickName: 'home',
        street1: 'street1',
        street2: 'street2'
      }
    };
    comp.ngOnChanges();
    expect(comp.address).toEqual(comp.card.billingDetails);
    expect(setupConfigProvider.billingAddress).toEqual(
      comp.card.billingDetails
    );
  });

  it('onNewAddressSelected method should set billing address', () => {
    const address = {
      id: 'id',
      city: 'city',
      country: 'US',
      state: 'CA',
      zip: '111111',
      nickName: 'home',
      street1: 'street1',
      street2: 'street2'
    };
    spyOn(paymentHandleService, 'setBillingAddress').and.callThrough();
    comp.onNewAddressSelected(address);
    expect(comp.address).toEqual(address);
    expect(paymentHandleService.setBillingAddress).toHaveBeenCalledWith(
      address
    );
  });

  it('Should show errors for invalid card holder name', () => {
    comp.card = {
      card: {
        holderName: '',
        cardExpiry: {
          year: 21,
          month: 10
        }
      },
      billingDetailsId: 'id'
    };
    comp.ngOnChanges();
    comp.cardsForm.markAsDirty();
    fixture.detectChanges();
    comp.save();
    fixture.detectChanges();
    expect(
      fixture.debugElement.nativeElement.querySelector('.form-field-error')
    ).not.toBeNull();
    expect(
      (
        fixture.debugElement.nativeElement.querySelector(
          '.form-field-error'
        ) as HTMLDivElement
      ).textContent.trim()
    ).toEqual(`Please enter a valid name`);
    comp.card.card.holderName =
      'HelloHelloHelloHelloHelloHelloHelloHelloHelloHelloHelloHelloHelloHelloHelloHelloHelloHello';
    comp.ngOnChanges();
    comp.cardsForm.markAsDirty();
    fixture.detectChanges();
    comp.save();
    fixture.detectChanges();
    expect(
      fixture.debugElement.nativeElement.querySelector('.form-field-error')
    ).not.toBeNull();
    expect(
      (
        fixture.debugElement.nativeElement.querySelector(
          '.form-field-error'
        ) as HTMLDivElement
      ).textContent.trim()
    ).toEqual(`Please enter a valid name`);
    comp.card.card.holderName = '234234234324&SDFsdfsdf(Sdfsdf';
    comp.ngOnChanges();
    comp.cardsForm.markAsDirty();
    fixture.detectChanges();
    comp.save();
    fixture.detectChanges();
    expect(
      fixture.debugElement.nativeElement.querySelector('.form-field-error')
    ).not.toBeNull();
    expect(
      (
        fixture.debugElement.nativeElement.querySelector(
          '.form-field-error'
        ) as HTMLDivElement
      ).textContent.trim()
    ).toEqual(`Please enter a valid name`);
    comp.card.card.holderName = 'Test Customer';
    comp.card.card.cardExpiry.year = 19;
    comp.card.card.cardExpiry.month = 1;
    comp.ngOnChanges();
    comp.cardsForm.markAsDirty();
    fixture.detectChanges();
    comp.save();
    fixture.detectChanges();
    expect(
      fixture.debugElement.nativeElement.querySelector('.form-field-error')
    ).not.toBeNull();
    expect(
      (
        fixture.debugElement.nativeElement.querySelector(
          '.form-field-error'
        ) as HTMLDivElement
      ).textContent.trim()
    ).toEqual(`Expiry date should be in future`);
  });

  it('save method should return without saving card when the form is invalid', () => {
    spyOn(paymentHandleService, 'editSavedPaymentHandle');
    comp.card = {
      card: {
        holderName: '',
        cardExpiry: {
          year: 19,
          month: 1
        }
      },
      billingDetailsId: 'id'
    };
    comp.ngOnChanges();
    fixture.detectChanges();
    comp.save();
    expect(paymentHandleService.editSavedPaymentHandle).not.toHaveBeenCalled();
  });

  it('save method should try to edit payment handle when form is valid', (done) => {
    const res = {};
    spyOn(paymentHandleService, 'editSavedPaymentHandle').and.returnValue(
      of(res)
    );
    spyOn(setupConfigProvider, 'replacePaymentHandle');
    const validYear = new Date().getFullYear() + 1;
    comp.card = {
      id: 'id',
      card: {
        holderName: 'Test',
        cardExpiry: {
          year: validYear % 2000,
          month: 3
        }
      },
      paymentHandleToken: 'paymentHandleToken',
      billingDetailsId: 'id'
    };
    const payload = {
      paymentType: 'CARD',
      paymentHandleTokenFrom: 'paymentHandleToken',
      card: {
        cardExpiry: {
          month: '03',
          year: validYear.toString()
        },
        holderName: 'Test'
      }
    };
    comp.ngOnChanges();
    fixture.detectChanges();
    comp.save();
    expect(paymentHandleService.editSavedPaymentHandle).toHaveBeenCalledWith(
      payload
    );
    setTimeout(() => {
      expect(setupConfigProvider.replacePaymentHandle).toHaveBeenCalledWith(
        'id',
        res
      );
      done();
    });
  });

  it('save method should handle errors by informing uses through error messages', (done) => {
    const res = new Error('MESSAGES.API_ERROR');
    const utilService: UtilService = TestBed.get(UtilService);
    spyOn(utilService, 'handleErrors');
    spyOn(paymentHandleService, 'editSavedPaymentHandle').and.returnValue(
      throwError(res)
    );
    spyOn(setupConfigProvider, 'replacePaymentHandle');
    const validYear = new Date().getFullYear() + 1;
    comp.card = {
      id: 'id',
      card: {
        holderName: 'Test',
        cardExpiry: {
          year: validYear % 2000,
          month: 3
        }
      },
      paymentHandleToken: 'paymentHandleToken',
      billingDetailsId: 'id'
    };
    const payload = {
      paymentType: 'CARD',
      paymentHandleTokenFrom: 'paymentHandleToken',
      card: {
        cardExpiry: {
          month: '03',
          year: validYear.toString()
        },
        holderName: 'Test'
      }
    };
    comp.ngOnChanges();
    fixture.detectChanges();
    comp.save();
    expect(paymentHandleService.editSavedPaymentHandle).toHaveBeenCalledWith(
      payload
    );
    setTimeout(() => {
      expect(utilService.handleErrors).toHaveBeenCalledWith(res);
      done();
    });
  });
});

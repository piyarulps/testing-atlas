import { ApmApiService } from 'internal/src/app/shared/apm/apm-api.service';
import { ClickProcessingService } from 'internal/src/app/shared/services/click-processing.service';
import { CommonComponentsModule } from 'internal/src/app/shared/components/common.components.module';
import { CommonDirectivesModule } from 'internal/src/app/shared/directives/common.directives.module';
import { CommonModule } from '@angular/common';
import { PaymentTokenMetaInfo } from 'common/communication-contract';
import { PaysafecardComponent } from 'internal/src/app/paysafecard/paysafecard.component';
import { PaysafecardModule } from 'internal/src/app/paysafecard/paysafecard.module';
import { Route } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { ModalState, ModalStateService } from 'internal/src/app/shared/services/modal-state.service';

describe('[UNIT TEST] PaysafecardComponent.', () => {
  const routes: Route[] = [{ path: 'payment-result', component: PaysafecardComponent }];
  let fixture: ComponentFixture<PaysafecardComponent>;
  let component: PaysafecardComponent;
  let clickProcessingService: ClickProcessingService;
  let setupConfigProvider: SetupConfigProvider;
  let modalStateService: ModalStateService;
  let apmApiService: ApmApiService;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [
        PaysafecardModule,
        CommonComponentsModule,
        CommonDirectivesModule,
        CommonModule,
        RouterTestingModule.withRoutes(routes),
      ],
    });
    createServices();
    createSpies();
  }));

  it('should make a payment', async(() => {
    createComponent();

    fixture.detectChanges();

    expect(component).toBeDefined();
    expect(modalStateService.setModalState).toHaveBeenCalledWith(ModalState.PENDING);
    expect(apmApiService.pay).toHaveBeenCalledWith(PaymentTokenMetaInfo.PAYSAFECARD);
    validateButtons();
  }));

  function validateButtons(): void {
    const paymentButtonSelector = 'checkout-button-area #payment-button-label';
    const paymentButtonLabel: string = fixture.nativeElement.querySelector(paymentButtonSelector).innerHTML;
    expect(paymentButtonLabel).toBe(setupConfigProvider.translation.apmButtonPay);
    const currency: string = setupConfigProvider.displayCurrency;
    const amount: string = setupConfigProvider.displayAmount;
    const orderTotal: string = fixture.nativeElement.querySelector('checkout-button-area .order-total').innerText;
    expect(orderTotal).toContain(`${setupConfigProvider.translation.orderTotal}: ${currency} ${amount}`);
  }

  function createServices(): void {
    setupConfigProvider = TestBed.get(SetupConfigProvider);
    setupConfigProvider.displayCurrency = 'HUF';
    setupConfigProvider.displayAmount = '43.21';
    clickProcessingService = TestBed.get(ClickProcessingService);
    modalStateService = TestBed.get(ModalStateService);
    apmApiService = TestBed.get(ApmApiService);
  }

  function createComponent(): void {
    fixture = TestBed.createComponent(PaysafecardComponent);
    component = fixture.componentInstance;
  }

  function createSpies(): void {
    spyOn(clickProcessingService, 'onPayButtonClick').and.callFake((callback: Function) => {
      callback();
    });
    spyOn(modalStateService, 'setModalState');
    spyOn(apmApiService, 'pay');
  }
});

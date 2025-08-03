import { ApmApiService } from 'internal/src/app/shared/apm/apm-api.service';
import { ClickProcessingService } from 'internal/src/app/shared/services/click-processing.service';
import { CommonComponentsModule } from 'internal/src/app/shared/components/common.components.module';
import { CommonDirectivesModule } from 'internal/src/app/shared/directives/common.directives.module';
import { CommonModule } from '@angular/common';
import { InteracComponent } from 'internal/src/app/interac/interac.component';
import { InteracModule } from 'internal/src/app/interac/interac.module';
import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { PaymentTokenMetaInfo } from 'common/communication-contract';
import { Route } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { ModalState, ModalStateService } from 'internal/src/app/shared/services/modal-state.service';

describe('[UNIT TEST] InteracComponent.', () => {
  const routes: Route[] = [{ path: 'payment-result', component: InteracComponent }];
  let fixture: ComponentFixture<InteracComponent>;
  let component: InteracComponent;
  let setupConfigProvider: SetupConfigProvider;
  let navigationService: NavigationService;
  let clickProcessingService: ClickProcessingService;
  let modalStateService: ModalStateService;
  let apmApiService: ApmApiService;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [
        InteracModule,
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
    expect(apmApiService.pay).toHaveBeenCalledWith(PaymentTokenMetaInfo.INTERAC);
    validateButtonArea();
  }));

  function validateButtonArea(): void {
    const paymentButtonSelector = 'checkout-button-area #payment-button-label';
    const paymentButtonLabel: string = fixture.nativeElement.querySelector(paymentButtonSelector).innerHTML;
    expect(paymentButtonLabel).toBe(setupConfigProvider.translation.apmButtonPay);

    const orderTotal: string = fixture.nativeElement.querySelector('checkout-button-area .order-total').innerText;
    const currency: string = component.setupConfigProvider.displayCurrency;
    const amount: string = component.setupConfigProvider.displayAmount;
    expect(orderTotal).toBe(`${component.setupConfigProvider.translation.orderTotal}: ${currency} ${amount}`);
  }

  function createServices(): void {
    setupConfigProvider = TestBed.get(SetupConfigProvider);
    setupConfigProvider.displayCurrency = 'HUF';
    setupConfigProvider.displayAmount = '43.21';
    navigationService = TestBed.get(NavigationService);
    clickProcessingService = TestBed.get(ClickProcessingService);
    modalStateService = TestBed.get(ModalStateService);
    apmApiService = TestBed.get(ApmApiService);
  }

  function createComponent(): void {
    fixture = TestBed.createComponent(InteracComponent);
    component = fixture.componentInstance;
  }

  function createSpies(): void {
    spyOn(navigationService, 'subscribeForCurrentRouteNavigation').and.callFake((callback: Function) => {
      callback();
    });
    spyOn(clickProcessingService, 'onPayButtonClick').and.callFake((callback: Function) => {
      callback();
    });
    spyOn(modalStateService, 'setModalState');
    spyOn(apmApiService, 'pay');
  }
});

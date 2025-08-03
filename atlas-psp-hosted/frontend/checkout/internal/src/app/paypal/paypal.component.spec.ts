import { ApmApiService } from 'internal/src/app/shared/apm/apm-api.service';
import { ApmResponseService } from 'internal/src/app/shared/apm/apm-response.service';
import { ClickProcessingService } from 'internal/src/app/shared/services/click-processing.service';
import { CommonComponentsModule } from 'internal/src/app/shared/components/common.components.module';
import { CommonDirectivesModule } from 'internal/src/app/shared/directives/common.directives.module';
import { CommonModule } from '@angular/common';
import { ModalStateService } from 'internal/src/app/shared/services/modal-state.service';
import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { PaypalComponent } from 'internal/src/app/paypal/paypal.component';
import { PaypalModule } from 'internal/src/app/paypal/paypal.module';
import { PaypalService } from 'internal/src/app/paypal/paypal.component.service';
import { RouterTestingModule } from '@angular/router/testing';
import { ScriptLoader } from 'internal/src/app/paypal/script-loader';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { Route, Router } from '@angular/router';

describe('[UNIT TEST] PaypalComponent', () => {
  const routes: Route[] = [{ path: 'payment-result', component: PaypalComponent }];
  let fixture: ComponentFixture<PaypalComponent>;
  let component: PaypalComponent;
  let navigationService: NavigationService;
  let clickProcessingService: ClickProcessingService;
  let setupConfigProvider: SetupConfigProvider;
  let modalStateService: ModalStateService;
  let apmApiService: ApmApiService;
  let paypalService: PaypalService;
  let apmResponseService: ApmResponseService;
  let scriptLoader: ScriptLoader;
  let button: any;
  let routerNavigateSpy: jasmine.Spy;
  let router: any;

  beforeEach(async(() => {
    const routerSpy: jasmine.SpyObj<any> = jasmine.createSpyObj('Router', ['navigate', 'url']);
    routerNavigateSpy = routerSpy.navigate;
    TestBed.configureTestingModule({
      imports: [
        PaypalModule,
        CommonComponentsModule,
        CommonDirectivesModule,
        CommonModule,
        RouterTestingModule.withRoutes(routes),
      ],
      providers: [{ provide: Router, useValue: routerSpy }],
    });
    createServices();
    createSpies();
    createComponent();
  }));

  it('should create a component with paypal button', async(() => {
    spyOn(navigationService, 'subscribeForCurrentRouteNavigation').and.callFake((callback: Function) => {
      callback();
    });
    fixture.detectChanges();

    fixture.whenStable().then(() => {
      expect(component).toBeDefined();
      expect(navigationService.subscribeForCurrentRouteNavigation).toHaveBeenCalledWith(jasmine.any(Function));
      expect(button.render).toHaveBeenCalledWith(jasmine.any(Object), '#paypal-button');
    });
  }));

  it('should move to error screen when paypal error occurs', async(() => {
    const payPalConfig: any = paypalService.createPayPalConfig();
    fixture.detectChanges();

    fixture.whenStable().then(() => {
      payPalConfig.onError();

      expect(apmResponseService.moveToFailureScreen).toHaveBeenCalled();
    });
  }));

  it('should remove any left over button and render a new one when tabs switches', async(() => {
    fixture.detectChanges();

    fixture.whenStable().then(() => {
      const div: HTMLElement = document.createElement('div');
      const paypalPlaceHolder: HTMLElement = document.getElementById('paypal-button');
      paypalPlaceHolder.appendChild(div);
      expect(paypalPlaceHolder.firstChild).toBeDefined();

      routerNavigateSpy.and.callFake(() =>
        Promise.resolve(true));
      navigationService.navigate('paypal');

      fixture.whenStable().then(() => {
        expect(paypalPlaceHolder.firstChild).toBeNull();
        expect(button.render).toHaveBeenCalledWith(jasmine.any(Object), '#paypal-button');
      });
    });
  }));

  function createServices(): void {
    setupConfigProvider = TestBed.get(SetupConfigProvider);
    setupConfigProvider.displayCurrency = 'HUF';
    setupConfigProvider.displayAmount = '43.21';
    navigationService = TestBed.get(NavigationService);
    clickProcessingService = TestBed.get(ClickProcessingService);
    modalStateService = TestBed.get(ModalStateService);
    apmApiService = TestBed.get(ApmApiService);
    paypalService = TestBed.get(PaypalService);
    apmResponseService = TestBed.get(ApmResponseService);
    router = TestBed.get(Router);
    router.url = '/paypal';
    scriptLoader = TestBed.get(ScriptLoader);

    scriptLoader.payPalScriptLoaded = true;
  }

  function createComponent(): void {
    fixture = TestBed.createComponent(PaypalComponent);
    component = fixture.componentInstance;
  }

  function createSpies(): void {
    spyOn(clickProcessingService, 'onPayButtonClick').and.callFake((callback: Function) => {
      callback();
    });
    spyOn(modalStateService, 'setModalState');
    spyOn(apmApiService, 'pay');
    button = { render: (): void => { /** Empty Function */ } };
    (window as any).paypal = { Button: button };
    spyOn(button, 'render').and.stub();
    spyOn(apmResponseService, 'moveToFailureScreen').and.stub();
  }
});

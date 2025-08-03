import { PaymentTokenMetaInfo } from 'common/communication-contract';
import { PaypalModule } from 'internal/src/app/paypal/paypal.module';
import { ScriptLoader } from 'internal/src/app/paypal/script-loader';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import {
  async, fakeAsync, flushMicrotasks, TestBed,
} from '@angular/core/testing';

describe('[UNIT TEST] ScriptLoader.', () => {
  let scriptLoader: ScriptLoader;
  let setupConfigProvider: SetupConfigProvider;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [PaypalModule],
    })
      .compileComponents()
      .then(() => {
        createServices();
      });
  }));

  it('should not load paypal checkout script when paypal is not configured', fakeAsync(() => {
    setupConfigProvider.paymentMethodsConfig = [{ paymentMethod: PaymentTokenMetaInfo.INTERAC }];
    scriptLoader.paypalCheckoutUrl = '';
    scriptLoader.subscribePaymentMethodConfig();

    setupConfigProvider.configurationReceivedSubject.next();
    flushMicrotasks();

    expect(scriptLoader.payPalScriptLoaded).toBeFalsy();
  }));

  it('should subscribe for paypal script load', () => {
    scriptLoader.payPalScriptLoaded = false;
    spyOn(scriptLoader.payPalScriptLoadedSubject, 'next').and.callThrough();
    scriptLoader.subscribeForPayPalScriptLoad(() => { /** Empty function */ });

    expect(scriptLoader.payPalScriptLoadedSubject.observers.length).toBe(1);
    expect(scriptLoader.payPalScriptLoadedSubject.next).not.toHaveBeenCalled();
  });

  it('should notify subscriber if script was already loaded', (done: DoneFn) => {
    scriptLoader.payPalScriptLoaded = true;
    spyOn(scriptLoader.payPalScriptLoadedSubject, 'next').and.callThrough();
    scriptLoader.subscribeForPayPalScriptLoad(() => {
      expect(scriptLoader.payPalScriptLoaded).toBeTruthy();
      expect(scriptLoader.payPalScriptLoadedSubject.next).toHaveBeenCalled();
      done();
    });
  });

  function createServices(): void {
    scriptLoader = TestBed.get(ScriptLoader);
    setupConfigProvider = TestBed.get(SetupConfigProvider);
  }
});

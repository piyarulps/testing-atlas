import { DeviceFingerprintingResponse } from 'hosted-utils';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { ThreatmetrixComponent } from 'internal/src/app/threatmetrix/threatmetrix.component';
import { ComponentFixture, TestBed } from '@angular/core/testing';

describe('[UNIT TEST] ThreatmetrixComponent.', () => {
  let component: ThreatmetrixComponent;
  let fixture: ComponentFixture<ThreatmetrixComponent>;

  let setupConfigProviderInstance: jasmine.SpyObj<SetupConfigProvider>;

  let subscribeForDeviceFingerprintingReceived: jasmine.Spy;

  beforeEach(() => {
    const setupConfigProvider: jasmine.SpyObj<SetupConfigProvider> = jasmine.createSpyObj('SetupConfigProvider', [
      'subscribeForConfigurationReceived',
      'subscribeForDeviceFingerprintingReceived',
    ]);
    subscribeForDeviceFingerprintingReceived = setupConfigProvider.subscribeForDeviceFingerprintingReceived;

    TestBed.configureTestingModule({
      declarations: [ThreatmetrixComponent],
      providers: [{ provide: SetupConfigProvider, useValue: setupConfigProvider }],
    }).compileComponents();

    fixture = TestBed.createComponent(ThreatmetrixComponent);
    setupConfigProviderInstance = TestBed.get(SetupConfigProvider);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should render threatmetrix component html if threatmetrix is enabled', (done: DoneFn) => {
    setupConfigProviderInstance.instanceId = 'sessionId';
    invokeSubscribeForDeviceFingerprintingReceivedCallback({
      threatMetrixOrgId: 'orgId',
      threatMetrixEnabled: true,
    });
    fixture.detectChanges();
    expect(component.threatMetrixEnabled).toBeTruthy();
    done();
  });

  it('should not render threatmetrix component html if threatmetrix is not enabled', (done: DoneFn) => {
    invokeSubscribeForDeviceFingerprintingReceivedCallback({
      threatMetrixEnabled: false,
    });
    fixture.detectChanges();
    expect(component.threatMetrixEnabled).toBeFalsy();
    done();
  });

  function invokeSubscribeForDeviceFingerprintingReceivedCallback(
    deviceFingerprintingResponse: DeviceFingerprintingResponse,
  ): void {
    const configurationReceivedCallback: Function = subscribeForDeviceFingerprintingReceived.calls.argsFor(0)[0];
    configurationReceivedCallback.call(component, deviceFingerprintingResponse);
  }
});

import { DeviceFingerprintingService } from 'internal/src/app/shared/services/device-fingerprinting.service';
import {
  AjaxRequest,
  DeviceFingerprintingResponse,
  ErrorListener,
  LogDetails,
  Logger,
  LogMessageEntity,
  LogType,
  RequestData,
  SuccessListener,
} from 'hosted-utils';

describe('[UNIT TEST] DeviceFingerprintingService.', () => {
  let ajaxRequestGetSpy: jasmine.Spy;
  let loggerLogSpy: jasmine.Spy;
  const ENVIRONMENT = 'https://localhost:3000/';
  const APIKEY = '123456';
  const INSTANCEID = '654321';
  const DEVICE_FINGERPRINTING_URI = 'checkout/api/v1/devicefingerprinting';
  const VERSION = '1.0.0';
  const LOG_DETAILS: LogDetails = {
    environmentUrl: ENVIRONMENT,
    clientInfo: {
      correlationId: INSTANCEID,
      apiKey: APIKEY,
      version: VERSION,
      appName: 'paysafe.checkout',
    },
  };
  const DEVICE_FINGERPRINTING_FAIL_MESSAGE = 'Device fingerprinting configuration failed to load.';

  beforeEach(() => {
    ajaxRequestGetSpy = spyOn(AjaxRequest, 'get').and.stub();
    loggerLogSpy = spyOn(Logger, 'log').and.stub();
  });

  it('should make http GET request with correct values', () => {
    const endpointUrl: string = ENVIRONMENT + DEVICE_FINGERPRINTING_URI;
    DeviceFingerprintingService.getDeviceFingerprintingData(INSTANCEID, APIKEY, ENVIRONMENT, VERSION);
    const expectedRequest: RequestData = {
      apiKey: APIKEY,
      clientInfo: {
        correlationId: INSTANCEID,
        version: VERSION,
        appName: 'paysafe.checkout',
      },
    };

    expect(ajaxRequestGetSpy).toHaveBeenCalledWith(
      endpointUrl,
      expectedRequest,
      jasmine.any(Function),
      jasmine.any(Function),
    );
  });

  it('should return threatmetrix enabled with orgId', (done: DoneFn) => {
    const endpointResponse: DeviceFingerprintingResponse = {
      threatMetrixEnabled: true,
      threatMetrixOrgId: 'orgId',
    };

    const expectedDeviceFingerprinting: DeviceFingerprintingResponse = {
      threatMetrixEnabled: true,
      threatMetrixOrgId: 'orgId',
    };

    const deviceFingerprintingPromise: Promise<DeviceFingerprintingResponse>
    = DeviceFingerprintingService.getDeviceFingerprintingData(
      INSTANCEID,
      APIKEY,
      ENVIRONMENT,
      VERSION,
    );

    const ci: jasmine.CallInfo<InferableFunction> = ajaxRequestGetSpy.calls.first();
    const onSuccess: SuccessListener = ci.args[3];

    onSuccess(endpointResponse, 200);

    deviceFingerprintingPromise.then((devicefingerprinting: DeviceFingerprintingResponse) => {
      expect(devicefingerprinting).toEqual(expectedDeviceFingerprinting);
      done();
    });
  });

  it('should return threatmetrix not enabled without orgId', (done: DoneFn) => {
    const endpointResponse: DeviceFingerprintingResponse = {
      threatMetrixEnabled: false,
    };

    const expectedDeviceFingerprinting: DeviceFingerprintingResponse = {
      threatMetrixEnabled: false,
    };

    const deviceFingerprintingPromise: Promise<DeviceFingerprintingResponse>
    = DeviceFingerprintingService.getDeviceFingerprintingData(
      INSTANCEID,
      APIKEY,
      ENVIRONMENT,
      VERSION,
    );

    const ci: jasmine.CallInfo<InferableFunction> = ajaxRequestGetSpy.calls.first();
    const onSuccess: SuccessListener = ci.args[3];

    onSuccess(endpointResponse, 200);

    deviceFingerprintingPromise.then((devicefingerprinting: DeviceFingerprintingResponse) => {
      expect(devicefingerprinting).toEqual(expectedDeviceFingerprinting);
      done();
    });
  });

  it('should return threatmetrix not enabled on error', (done: DoneFn) => {
    const dfPromise: Promise<DeviceFingerprintingResponse> = DeviceFingerprintingService.getDeviceFingerprintingData(
      INSTANCEID,
      APIKEY,
      ENVIRONMENT,
      VERSION,
    );

    let error: any;

    const ci: jasmine.CallInfo<InferableFunction> = ajaxRequestGetSpy.calls.first();
    const onFail: ErrorListener = ci.args[2];

    onFail(error, null, null);

    dfPromise.then((devicefingerprinting: DeviceFingerprintingResponse) => {
      expect(loggerLogSpy).toHaveBeenCalledWith(
        new LogMessageEntity(LogType.CONVERSION, DEVICE_FINGERPRINTING_FAIL_MESSAGE),
        LOG_DETAILS,
      );
      expect(devicefingerprinting).toEqual({ threatMetrixEnabled: false });
      done();
    });
  });
});

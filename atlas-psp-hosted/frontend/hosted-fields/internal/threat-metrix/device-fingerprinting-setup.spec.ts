import * as Util from 'hosted-utils';
import { DeviceFingerprinting } from 'internal/threat-metrix/device-fingerprinting-setup';
import { fieldInfo } from 'internal/field-info';
import { FieldType } from 'common/field-type';
import { instanceContext } from 'common/instance-context';
import { ThreatMetrixHtmlUtil } from 'internal/threat-metrix/threat-metrix-html-util';

describe('[UNIT TEST] Device fingerprinting setup. ', () => {
  const CORRELATION_ID = 'correlationId12345';
  const INVOCATION_ID = 'invocationId12345';

  const CLIENT_INFO = {
    correlationId: CORRELATION_ID,
    version: '$VERSION$',
    invocationId: INVOCATION_ID,
    appName: 'paysafe.js',
  };

  const INSTANCE_CONTEXT = {
    environmentUrl: 'https://device-fingerprinting.com/',
    assetUrl: 'asset-url',
    apiKey: 'devicefp-apiKey',
    hasExpiryDate: false,
  };

  let ajaxRequestSendSpy: jasmine.Spy;
  let threatMetrixHtmlUtilSpy: jasmine.Spy;

  beforeAll(() => {
    fieldInfo.instanceId = CORRELATION_ID;
  });

  beforeEach(() => {
    fieldInfo.type = FieldType.CardNumber;
    ajaxRequestSendSpy = spyOn(Util.AjaxRequest, 'get').and.stub();
    spyOn(instanceContext, 'forInstanceId').and.returnValue(INSTANCE_CONTEXT);
    threatMetrixHtmlUtilSpy = spyOn(ThreatMetrixHtmlUtil, 'addThreatMetrixProfiler').and.stub();
    spyOn(Util, 'generateGUID').and.returnValue(INVOCATION_ID);
  });

  it('should invoke ajax handler with correct uri', (done: DoneFn) => {
    const expectedUrl = `${INSTANCE_CONTEXT.environmentUrl}js/api/v1/devicefingerprinting`;

    ajaxRequestSendSpy.and.callFake((url: string) => {
      expect(url).toEqual(expectedUrl);
      done();
    });

    DeviceFingerprinting.setup();
  });

  it('should invoke ajax handler with correct request invocation id and apikey', (done: DoneFn) => {
    const expectedData: Util.RequestData = {
      apiKey: INSTANCE_CONTEXT.apiKey,
      clientInfo: CLIENT_INFO,
    };

    ajaxRequestSendSpy.and.callFake((url: string, data: Util.RequestData) => {
      expect(data).toEqual(expectedData);
      done();
    });

    DeviceFingerprinting.setup();
  });

  it('should invoke ajax handler with success function', (done: DoneFn) => {
    ajaxRequestSendSpy.and.callFake((url: string, data: Util.RequestData, onError: Function, onSuccess: Function) => {
      expect(onSuccess).toEqual(jasmine.any(Function), 'onSuccess is not a function');
      done();
    });

    DeviceFingerprinting.setup();
  });

  it('should reply with correct deviceFingerprinting result message on success', (done: DoneFn) => {
    const result = {
      threatMetrixEnabled: true,
      threatMetrixOrgId: 'org_id',
    };

    ajaxRequestSendSpy.and.callFake((url: string, data: Util.RequestData, onError: Function, onSuccess: Function) => {
      onSuccess(result);
      expect(threatMetrixHtmlUtilSpy).toHaveBeenCalledWith(result);
      done();
    });

    DeviceFingerprinting.setup();
  });
});

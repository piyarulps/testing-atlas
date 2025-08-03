import { getCommunication } from 'component-lib/communication';
import { HostedError } from 'component-lib/errors/error';
import { iosHelper } from 'component-lib/ios-helper';
import { StyleHelper } from 'component-lib/style-helper';
import { FormDetails, ThreeDSHtmlUtil } from 'component-lib/three-ds-html-util';

describe('Three ds html util', () => {
  const ENVIRONMENT_URL = 'http://127.0.0.1:8056/hosted/';
  const VERSION = '1.0.0';
  const DETAILS: FormDetails = {
    acsUrl: 'acs',
    instanceId: 'InstanceId-12345',
    paReq: 'PaReq-123',
    invocationId: 'invocationId-12345',
    assetUrl: 'https://paysafe.com/',
    environmentUrl: ENVIRONMENT_URL,
    appName: 'paysafe.js',
    version: VERSION,
  };

  const emptyFunction = (): void => {
    // Empty function
  };

  let styleHelperApplyStyleSpy: jasmine.Spy;
  let htmlFormElementSubmit: jasmine.Spy;
  let iosHelperIsDeviceIosSpy: jasmine.Spy;
  let communicationUnsubscribeSpy: jasmine.Spy;

  beforeEach(() => {
    htmlFormElementSubmit = spyOn(HTMLFormElement.prototype, 'submit').and.stub();
    styleHelperApplyStyleSpy = spyOn(StyleHelper, 'applyStyle').and.stub();
    iosHelperIsDeviceIosSpy = spyOn(iosHelper, 'isDeviceIos').and.returnValue(false);
    communicationUnsubscribeSpy = spyOn(getCommunication(), 'unsubscribeForAllEvents');
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('should apply styles', () => {
    ThreeDSHtmlUtil.openBankIframeMock(DETAILS, emptyFunction);

    expect(styleHelperApplyStyleSpy).toHaveBeenCalled();
  });

  it('should add hidden paReq input', () => {
    ThreeDSHtmlUtil.openBankIframeMock(DETAILS, emptyFunction);

    const inputs = document.getElementsByTagName('input');
    if (inputs.length === 3) {
      const paReqInput = inputs[0];
      expect(paReqInput.type).toEqual('hidden');
      expect(paReqInput.name).toEqual('PaReq');
      expect(paReqInput.value).toEqual(DETAILS.paReq);

      const termUrlInput = inputs[1];
      expect(termUrlInput.name).toEqual('TermUrl');
      expect(termUrlInput.value).toEqual(`${ENVIRONMENT_URL}api/v1/three-d-secure/results/${VERSION}`);

      const mdInput = inputs[2];
      expect(mdInput.name).toEqual('MD');
      expect(mdInput.value).toEqual(
        `correlationId=${DETAILS.instanceId};invocationId=${DETAILS.invocationId};appName=paysafe.js`,
      );
    } else {
      fail('Created inputs count is not correct');
    }
  });

  it('should invoke callback with error and unsubscribe for all events when close button is clicked', () => {
    htmlFormElementSubmit.and.callFake(() => {
      const closeButton = document.getElementById('paysafe-3ds-close-button');
      closeButton.click();
    });

    ThreeDSHtmlUtil.openBankIframeMock(DETAILS, (callback: Function) => {
      expect(callback).toEqual(HostedError.createAbortedAuthenticationError);
      expect(communicationUnsubscribeSpy).toHaveBeenCalled();
    });
  });

  it('should resolve correct overlay style when app is checkout', () => {
    DETAILS.appName = 'paysafe.checkout';

    ThreeDSHtmlUtil.openBankIframeMock(DETAILS, emptyFunction);

    const mostRecentCallArgs = styleHelperApplyStyleSpy.calls.mostRecent().args;
    expect(mostRecentCallArgs[0]['#paysafe-3ds-overlay']).toEqual({});
  });

  it('should invoke appendElement and resolveIosStyles if device is ios', (done: DoneFn) => {
    const appendElementSpy = spyOn(iosHelper, 'appendElement').and.callFake((element: HTMLElement) => {
      document.body.appendChild(element);
    });
    const resolveIosStylesSpy = spyOn(iosHelper, 'resolveIosStyles').and.stub();
    iosHelperIsDeviceIosSpy.and.returnValue(true);
    styleHelperApplyStyleSpy.and.callFake(() => {
      expect(appendElementSpy).toHaveBeenCalledTimes(2);
      expect(resolveIosStylesSpy).toHaveBeenCalled();
      done();
    });

    ThreeDSHtmlUtil.openBankIframeMock(DETAILS, emptyFunction);
  });

  it('should invoke scrollToDefaultPosition and removeBodyStyles if device is ios when close is clicked', (done: DoneFn) => {
    const scrollToDefaultPositionSpy = spyOn(iosHelper, 'scrollToDefaultPosition').and.stub();
    const removeBodyStylesSpy = spyOn(iosHelper, 'removeBodyStyles').and.stub();
    styleHelperApplyStyleSpy.and.callFake(() => {
      iosHelperIsDeviceIosSpy.and.returnValue(true);
      const closeButton = document.getElementById('paysafe-3ds-close-button');
      closeButton.click();
    });

    ThreeDSHtmlUtil.openBankIframeMock(DETAILS, () => {
      expect(scrollToDefaultPositionSpy).toHaveBeenCalled();
      expect(removeBodyStylesSpy).toHaveBeenCalled();
      done();
    });
  });
});

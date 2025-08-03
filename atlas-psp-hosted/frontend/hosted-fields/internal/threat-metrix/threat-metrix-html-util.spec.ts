import { DeviceFingerprintingResponse } from 'hosted-utils';
import { fieldInfo } from 'internal/field-info';
import { ThreatMetrixHtmlUtil } from 'internal/threat-metrix/threat-metrix-html-util';

describe('[UNIT TEST] Threat Metrix html util.', () => {
  const CORRELATION_ID = 'correlationId12345';

  const DEVICE_FP: DeviceFingerprintingResponse = {
    threatMetrixEnabled: true,
    threatMetrixOrgId: 'org_id',
  };

  beforeAll(() => {
    fieldInfo.instanceId = CORRELATION_ID;
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('should add noscript tag', () => {
    ThreatMetrixHtmlUtil.addThreatMetrixProfiler(DEVICE_FP);

    const noscripts = document.getElementsByTagName('noscript');
    if (noscripts.length !== 1) {
      fail('No noscript tag created');
    }
  });

  it('should add script tag', () => {
    ThreatMetrixHtmlUtil.addThreatMetrixProfiler(DEVICE_FP);

    const scripts = document.getElementsByTagName('script');
    if (scripts.length > 1) {
      let dfScriptFound = false;
      for (let i = 0; i < scripts.length; i++) {
        if (scripts[i].src.search(CORRELATION_ID)) {
          dfScriptFound = true;
        }
      }
      expect(dfScriptFound).toBe(true);
    } else {
      fail('Created script is not correct');
    }
  });

  it('should add iframe', () => {
    ThreatMetrixHtmlUtil.addThreatMetrixProfiler(DEVICE_FP);

    const iframes = document.getElementsByTagName('iframe');
    if (iframes.length === 1) {
      const iframe = iframes[0];
      expect(iframe.id).toEqual('paysafe-threat-metrix-iframe');
      expect(iframe.src).toContain(CORRELATION_ID);
      expect(iframe.src).toContain(DEVICE_FP.threatMetrixOrgId);
    } else {
      fail('Created iframe is not correct');
    }
  });
});

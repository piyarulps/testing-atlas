import { DeviceFingerprintingResponse } from 'hosted-utils';
import { fieldInfo } from 'internal/field-info';

const THREAT_METRIX_URL = 'https://tms.paysafe.com/fp/tags';

export class ThreatMetrixHtmlUtil {
  public static addThreatMetrixProfiler(fingerprintResponse: DeviceFingerprintingResponse): void {
    if (fingerprintResponse == null || !fingerprintResponse.threatMetrixEnabled) {
      return;
    }
    document.body.appendChild(ThreatMetrixHtmlUtil.createThreatMetrixProfilerHtml(fingerprintResponse));
  }

  private static createThreatMetrixProfilerHtml(fingerprintResponse: DeviceFingerprintingResponse): HTMLDivElement {
    const tmDiv = document.createElement('div');
    tmDiv.id = 'threat-metrix-profiler';
    tmDiv.appendChild(ThreatMetrixHtmlUtil.createScript(fingerprintResponse.threatMetrixOrgId, fieldInfo.instanceId));
    tmDiv.appendChild(ThreatMetrixHtmlUtil.createNoscript(fingerprintResponse.threatMetrixOrgId, fieldInfo.instanceId));
    return tmDiv;
  }

  private static createScript(orgId: string, sessionId: string): HTMLScriptElement {
    const tmScript = document.createElement('script');
    tmScript.type = 'text/javascript';
    tmScript.src = THREAT_METRIX_URL + ThreatMetrixHtmlUtil.constructMerchantFields(orgId, sessionId);
    return tmScript;
  }

  private static createNoscript(orgId: string, sessionId: string): HTMLElement {
    const tmNoscript = document.createElement('noscript');
    tmNoscript.appendChild(ThreatMetrixHtmlUtil.createIframe(orgId, sessionId));
    return tmNoscript;
  }

  private static createIframe(orgId: string, sessionId: string): HTMLIFrameElement {
    const tmIframe = document.createElement('iframe');
    tmIframe.setAttribute('aria-hidden', 'true');
    tmIframe.id = 'paysafe-threat-metrix-iframe';
    tmIframe.src = THREAT_METRIX_URL + ThreatMetrixHtmlUtil.constructMerchantFields(orgId, sessionId);
    return tmIframe;
  }

  private static constructMerchantFields(orgId: string, sessionId: string): string {
    return `?org_id=${orgId}&session_id=${sessionId}`;
  }
}

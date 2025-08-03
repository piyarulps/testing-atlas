import { constructLogDetails } from 'common/utilities';
import { fieldInfo } from 'internal/field-info';
import { FieldType } from 'common/field-type';
import { instanceContext } from 'common/instance-context';
import { RequestFactory } from 'internal/internal-handlers';
import { ThreatMetrixHtmlUtil } from 'internal/threat-metrix/threat-metrix-html-util';
import {
  AjaxRequest, DeviceFingerprintingResponse, generateGUID, Logger, LogMessage, RequestData,
} from 'hosted-utils';

const THREAD_METRIX_SETUP_URI = 'js/api/v1/devicefingerprinting';

export class DeviceFingerprinting {
  public static setup(): void {
    if (DeviceFingerprinting.shouldSetupDeviceFingerprinting()) {
      DeviceFingerprinting.loadDeviceFingerprintingSetupData();
    }
  }

  private static loadDeviceFingerprintingSetupData(): void {
    const url = instanceContext.forInstanceId().environmentUrl + THREAD_METRIX_SETUP_URI;
    const requestData: RequestData = {
      apiKey: instanceContext.forInstanceId().apiKey,
      clientInfo: RequestFactory.constructClientInfo(generateGUID()),
    };

    AjaxRequest.get(
      url,
      requestData,
      () => {
        Logger.log(
          LogMessage.createFailedToReceiveDeviceFingerprintingConfiguration(),
          constructLogDetails(fieldInfo.instanceId),
        );
      },
      (response: DeviceFingerprintingResponse) => {
        Logger.log(
          LogMessage.createSuccessfulReceivingOfDeviceFingerprintingConfiguration(),
          constructLogDetails(fieldInfo.instanceId),
        );
        ThreatMetrixHtmlUtil.addThreatMetrixProfiler(response);
      },
    );
  }

  private static shouldSetupDeviceFingerprinting(): boolean {
    return fieldInfo.type === FieldType.CardNumber;
  }
}

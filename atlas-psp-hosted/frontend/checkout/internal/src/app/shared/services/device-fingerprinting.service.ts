import { constructLogDetails } from 'common/utilities';
import {
  AjaxRequest,
  DeviceFingerprintingResponse,
  LogDetails,
  Logger,
  LogMessage,
  PAYSAFE_CHECKOUT,
  RequestData,
} from 'hosted-utils';

const DEVICE_FINGERPRINTING_URI = 'checkout/api/v1/devicefingerprinting';

export class DeviceFingerprintingService {
  private static readonly FAILSAFE_DEVICEFINGERPRINTING: DeviceFingerprintingResponse = {
    threatMetrixEnabled: false,
  };

  public static getDeviceFingerprintingData(
    instanceId: string,
    apiKey: string,
    environment: string,
    version: string,
  ): Promise<DeviceFingerprintingResponse> {
    const requestData: RequestData = {
      apiKey,
      clientInfo: {
        correlationId: instanceId,
        version,
        appName: PAYSAFE_CHECKOUT,
      },
    };
    const logDetails: LogDetails = constructLogDetails(instanceId, environment, apiKey, version);
    return new Promise<DeviceFingerprintingResponse>(
      (resolve: (value?: DeviceFingerprintingResponse | PromiseLike<DeviceFingerprintingResponse>) => void): void =>
        AjaxRequest.get(
          environment + DEVICE_FINGERPRINTING_URI,
          requestData,
          () => {
            Logger.log(LogMessage.createFailedToReceiveDeviceFingerprintingConfiguration(), logDetails);
            resolve(this.FAILSAFE_DEVICEFINGERPRINTING);
          },
          (response: DeviceFingerprintingResponse) => {
            Logger.log(LogMessage.createSuccessfulReceivingOfDeviceFingerprintingConfiguration(), logDetails);
            resolve(response);
          },
        ),
    );
  }
}

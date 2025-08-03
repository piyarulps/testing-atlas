import { Injectable } from '@angular/core';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { ThreeDSecureUtil, ThreeDsV2Details, TokenizeRequest } from 'hosted-utils';

@Injectable()
export class ThreeDSecureService {
  constructor(private setupConfigProvider: SetupConfigProvider) {}

  public handleThreeDsV2Lifecycle = (tokenizeRequest: TokenizeRequest, cardBin: string): Promise<string> => {
    const details: ThreeDsV2Details = this.prepareThreeDsDetails(tokenizeRequest, cardBin);
    return ThreeDSecureUtil.handleThreeDsV2Lifecycle(details);
  };

  public handleThreeDsV2SavedCardLifecycle = (tokenizeRequest: TokenizeRequest, cardBin: string): Promise<string> => {
    const details: ThreeDsV2Details = this.prepareThreeDsDetails(tokenizeRequest, cardBin);
    return ThreeDSecureUtil.handleThreeDsV2SavedCardLifecycle(details);
  };

  private prepareThreeDsDetails(tokenizeRequest: TokenizeRequest, cardBin: string): ThreeDsV2Details {
    return {
      tokenizeRequest,
      brandsToDeviceFingerprint: this.setupConfigProvider.threeDSecureV2Details.brandsToDeviceFingerprint,
      clientInfo: this.setupConfigProvider.getClientInfo(),
      apiKey: this.setupConfigProvider.apiKey,
      environment: this.setupConfigProvider.environment,
      cardBin,
    };
  }
}

import { HostedErrorEntity } from 'hosted-utils';

export class ThreeDSv2TokenizationResultMessage {
  constructor(public errorResponse: HostedErrorEntity, public token: string, public sdkChallengePayload?: string) {}
}

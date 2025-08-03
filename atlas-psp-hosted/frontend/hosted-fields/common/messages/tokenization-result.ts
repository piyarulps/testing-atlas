import { HostedErrorEntity } from 'hosted-utils';

export type ThreeDSMessage = {
  id?: string;
  acsURL?: string;
  paReq?: string;
  cardBin?: string;
};

/**
 * Represents structure of a message describing the tokenization result
 */
export class TokenizationResultMessage {
  constructor(public errorResponse: HostedErrorEntity, public token: string, public threeDS?: ThreeDSMessage) {}
}

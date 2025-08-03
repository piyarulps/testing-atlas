import { TokenizationRequestMessage } from 'common/messages/tokenization-request';

export class ThreeDSv2TokenizationRequestMessage extends TokenizationRequestMessage {
  public deviceFingerprintingId: string;

  constructor(invocationId: string) {
    super(invocationId);
  }
}

import { PaymentMessage } from 'common/messages/payment-message';

export class ThreeDSv2AuthenticationRequestMessage extends PaymentMessage {
  constructor(public authenticationId: string, public accountId: number, invocationId: string) {
    super(invocationId);
  }
}

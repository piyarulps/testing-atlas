import { PaymentMessage } from 'common/messages/payment-message';

export class AuthenticationRequestMessage extends PaymentMessage {
  constructor(public paRes: string, public enrollmentId: string, public accountId: number, invocationId: string) {
    super(invocationId);
  }
}

import { fieldInfo } from 'internal/field-info';
import { instanceContext } from 'common/instance-context';
import { MessageParticipant } from 'common/message-participant';
import { PaymentMessage } from 'common/messages/payment-message';
import { SDKCommunication } from 'internal/sdk-communication';
import { VERSION } from 'common/meta-info';
import {
  BasicRequest, Card, ClientInfo, PAYSAFE_JS,
} from 'hosted-utils';

export class RequestFactory {
  public static buildRequestFrom(message: PaymentMessage): BasicRequest {
    const request: BasicRequest = {
      card: RequestFactory.collect(),
    };
    if (message.holderName) {
      (request.card as Card).holderName = message.holderName;
    }
    if (message.zip && message.country) {
      request.billingAddress = {
        country: message.country,
        zip: message.zip,
        state: message.state,
        city: message.city,
        street: message.street,
        street2: message.street2,
      };
    }
    return request;
  }

  public static constructClientInfo(invocationId: string): ClientInfo {
    return {
      correlationId: fieldInfo.instanceId,
      version: VERSION,
      invocationId,
      appName: PAYSAFE_JS,
    };
  }

  public static getCardBin(): string {
    return RequestFactory.getCardNumber().substr(0, 6);
  }

  public static getExpiryYear(): string {
    const { hasExpiryDate } = instanceContext.forInstanceId();
    const expiryYear = hasExpiryDate
      ? RequestFactory.getExpiryDatePart(1)
      : RequestFactory.getValue(MessageParticipant.ExpiryYear);
    return `20${expiryYear}`;
  }

  public static getExpiryMonth(): string {
    const { hasExpiryDate } = instanceContext.forInstanceId();
    return hasExpiryDate
      ? RequestFactory.getExpiryDatePart(0)
      : RequestFactory.getValue(MessageParticipant.ExpiryMonth);
  }

  private static collect(): Card {
    const card: any = {
      cardNum: RequestFactory.getCardNumber(),
      cardExpiry: {
        month: RequestFactory.getExpiryMonth(),
        year: RequestFactory.getExpiryYear(),
      },
    };
    const cvv = RequestFactory.getCvv();
    if (cvv) {
      card.cvv = cvv;
    }
    return card;
  }

  private static getCvv(): string {
    return RequestFactory.getValue(MessageParticipant.Cvv);
  }

  private static getCardNumber(): string {
    return RequestFactory.getValue(MessageParticipant.CardNumber).replace(/-|\s/g, '');
  }

  private static getExpiryDatePart(part: number): string {
    return RequestFactory.getValue(MessageParticipant.ExpiryDate).split(' / ')[part];
  }

  private static getValue(participant: MessageParticipant): string {
    return SDKCommunication.get(participant).document.getElementsByTagName('input')[0].value;
  }
}

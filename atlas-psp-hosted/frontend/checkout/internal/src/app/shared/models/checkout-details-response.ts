import { PaymentMethod } from 'internal/src/app/shared/models/payment-method';
import { SavedCard } from 'internal/src/app/shared/models/saved-card';
import { ThreeDsV2Config } from 'hosted-utils';

export class CheckoutDetailsResponse {
  public paymentMethods: PaymentMethod[] = [];

  public savedCards: SavedCard[] = [];

  public threeDSecureV2Details: ThreeDsV2Config;
}

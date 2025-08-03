import { PaymentMessage } from 'common/messages/payment-message';
import {
  BillingCycle,
  ElectronicDelivery,
  OrderItemDetails,
  Profile,
  PurchasedGiftCardDetails,
  ShippingAddress,
  UserAccountDetails,
} from 'hosted-utils';

export class TokenizationRequestMessage extends PaymentMessage {
  public amount: number;

  public currency: string;

  public accountId: number;

  public merchantUrl: string;

  public useThreeDSecureVersion2: boolean;

  public authenticationPurpose: string;

  public maxAuthorizationsForInstalmentPayment: number;

  public billingCycle: BillingCycle;

  public electronicDelivery: ElectronicDelivery;

  public profile: Profile;

  public messageCategory: string;

  public requestorChallengePreference: string;

  public transactionIntent: string;

  public initialPurchaseTime: string;

  public orderItemDetails: OrderItemDetails;

  public purchasedGiftCardDetails: PurchasedGiftCardDetails;

  public userAccountDetails: UserAccountDetails;

  public shippingAddress: ShippingAddress;

  public useAsShippingAddress: boolean;

  public force3DS1: boolean;

  constructor(invocationId: string) {
    super(invocationId);
  }
}

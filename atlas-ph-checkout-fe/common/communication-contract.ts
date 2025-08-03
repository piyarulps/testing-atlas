import { Environment, HostedErrorEntity } from "../utils";

export namespace CommunicationEvent {
  export const LOADED = "Loaded";
  export const CLOSE = "Close";
  export const TOKENIZE_RESULT = "TokenizationResult";
  export const THREEDS_FINISHED = "ThreeDSFinished";
  export const CONFIGURATION = "Configuration";
  export const FLOW_CONTROL_CLOSE = "FlowControlClose";
  export const FLOW_CONTROL_SUCCESS = "FlowControlSuccess";
  export const FLOW_CONTROL_FAILURE = "FlowControlFailure";
  export const CHECKOUT_EXPIRED = "CheckoutExpired";
  export const PAYMENT_HANDLE_CREATED = "PAYMENT_HANDLE_CREATED";
  export const PAYMENT_HANDLE_REDIRECT = "PAYMENT_HANDLE_REDIRECT";
}

export namespace PaymentTokenMetaInfo {
  export const DIRECT_DEBIT = "DirectDebit";
  export const CARDS = "Cards";
  export const INTERAC = "Interac";
  export const PAYSAFECARD = "Paysafecard";
  export const PAYPAL = "PayPal";
}

export type TokenizationMessage = {
  error: HostedErrorEntity;
  paymentHandleToken: string;
  paymentMethod: string;
  customerOperation: string;
  amount: number;
  transactionType: string;
};

export type SetupConfigurationMessage = {
  apiKey: string;
  version: string;
  instanceId: string;
  options: Options;
};

export type Options = {
  amount?: number;
  currency: string;
  environmentUrl?: string;
  locale?: string;
  billingAddress?: BillingAddress;
  paymentMethodDetails?: PaymentMethodDetails;
  skin?: string;
  singleUseCustomerToken?: string;
  customer?: CustomerProfile;
  canEditAmount?: boolean;
  merchantRefNum: string;
  simulator?: string;
  liveMode?: boolean;
  merchantDescriptor?: MerchantDescriptor;
  payout?: boolean;
  payoutConfig?: PayoutConfig;
  displayPaymentMethods?: string[];
  threeDs?: ThreeDs;
  shippingDetails?: ShippingDetails;
};

export type PaymentMethodDetails = {
  card?: CardDetail;
  vippreferred?: VippreferredDetail;
  skrill?: SkrillDetail;
  paysafecard?: PaysafecardDetail;
  paysafecash?: PaysafecashDetail;
  sightline?: SightlineDetail;
  instantach?: InstantACHDetail;
  neteller?: NetellerDetail;
  paypal?: PaypalDetail;
  interac?: InteracDetails
};

export type CardDetail = {
  accountId?: string;
};

export type VippreferredDetail = {
  accountId?: string;
  consumerId?: string;
  registrationId?: string;
};

export type SkrillDetail = {
  accountId?: string;
  consumerId: string;
  emailSubject: string;
  emailMessage: string;
};

export type PaypalDetail = {
  accountId?: string;
  consumerId: string;
  recipientType: string;
};

export type InteracDetails = {
  accountId?: string;
  consumerId: string;
  emailSubject: string;
  emailMessage: string;
};

export type InstantACHDetail = {
  accountId?: string;
  consumerId: string;
  emailSubject: string;
  emailMessage: string;
  paymentId?: string; // for withdraw flow in IACH
};

export type NetellerDetail = {
  consumerId: string;
};

export type SightlineDetail = {
  accountId?: string;
  consumerId: string;
  transactionFee?: number;
  ssn?: string;
  last4ssn?: string;
};

export type PaysafecardDetail = {
  accountId?: string;
  consumerId: string;
};

export type PaysafecashDetail = {
  accountId?: string;
  consumerId: string;
};

export type AccountInformation = {
  CC: number;
};

export type BillingAddress = {
  nickName?: string;
  city: string;
  country: string;
  zip: string;
  street: string;
  street2?: string;
  state: string;
};

export const PAYMENT_METHOD_VALID_VALUES: Array<string> = [
  "cards",
  "directdebit",
  "paysafecard",
  "interac",
  "paypal",
];

export type SalvageConfiguration = {
  CARD?: PaymentMethodDetails;
  PAYSAFECASH?: PaymentMethodDetails;
  PAYSAFECARD?: PaymentMethodDetails;
  SKRILL?: PaymentMethodDetails;
  SIGHTLINE?: PaymentMethodDetails;
  VIPPREFERRED?: PaymentMethodDetails;
  INSTANTACH?: PaymentMethodDetails;
};

export type SetupOptions = {
  amount?: number;
  currency: string;
  environment?: string | Environment.ResourceUrls;
  locale?: string;
  billingAddress: BillingAddress;
  paymentMethodDetails?: PaymentMethodDetails;
  skin?: string;
  singleUseCustomerToken?: string;
  canEditAmount?: boolean;
  customer: CustomerProfile;
  liveMode?: boolean;
  simulator?: string;
  merchantRefNum: string;
  merchantDescriptor?: MerchantDescriptor;
  payout?: boolean;
  payoutConfig?: PayoutConfig;
  displayPaymentMethods?: string[];
  threeDs?: ThreeDs;
  shippingDetails?: ShippingDetails;
};

export type CustomerProfile = {
  firstName: string;
  lastName: string;
  dateOfBirth?: DateOfBirth;
  email: string;
};

export type DateOfBirth = {
  year: number;
  month: number;
  day: number;
};

export type MerchantDescriptor = {
  dynamicDescriptor: string;
  phone: string;
};

export type TokenizationResult = {
  paymentHandleToken: string;
  paymentMethod: string;
  customerOperation: string;
  amount: number;
  transactionType: string;
};

export type PayoutConfig = {
  maximumAmount: number;
};

// BillingCycle inner object of ThreeDs
export type BillingCycle = {
  endDate: string;
  frequency: number;
};

// OrderItemDetails inner object of ThreeDs
export type OrderItemDetails = {
  preOrderItemAvailabilityDate: string;
  preOrderPurchaseIndicator: string;
  reorderItemsIndicator: string;
  shippingIndicator: string;
};

// PurchasedGiftCardDetails inner object of ThreeDs
export type PurchasedGiftCardDetails = {
  amount: number;
  count: number;
  currency: string;
};

// PaymentAccountDetails inner object of ThreeDs
export type PaymentAccountDetails = {
  createdRange: string;
  createdDate: string;
};

// UserAccountDetails inner object of ThreeDs
export type UserAccountDetails = {
  addCardAttemptsForLastDay: number;
  changedDate: string;
  changedRange: string;
  createdDate: string;
  createdRange: string;
  passwordChangedDate: string;
  passwordChangedRange: string;
  paymentAccountDetails: PaymentAccountDetails;
};

// PriorThreeDSAuthentication inner object of ThreeDs
export type PriorThreeDSAuthentication = {
  data: string;
  method: string;
  id: string;
  time: Date;
};

// ShippingDetailsUsage inner object of ThreeDs
export type ShippingDetailsUsage = {
  cardHolderNameMatch: boolean;
  initialUsageDate: string;
  initialUsageRange: string;
};

export type ShippingDetails = {
  recipientName?: string;
  city?: string;
  country?: string;
  zip?: string;
  street?: string;
  street2?: string;
  state?: string;
  shipMethod?: string;
};

// TravelDetails inner object of ThreeDs
export type TravelDetails = {
  isAirTravel: boolean;
  airlineCarrier: string;
  departureDate: string;
  destination: string;
  origin: string;
  passengerFirstName: string;
  passengerLastName: string;
};

// UserLogin inner object of ThreeDs
export type UserLogin = {
  authenticationMethod: string;
  data: string;
  time: Date;
};

// BrowserDetails inner object of ThreeDs
export type BrowserDetails = {
  acceptHeader: string;
  colorDepthBits: string;
  customerIp: string;
  javascriptEnabled: boolean;
  javaEnabled: boolean;
  language: string;
  screenHeight: number;
  screenWidth: number;
  timezoneOffset: number;
  userAgent: string;
};

// Root object of ThreeDs
export type ThreeDs = {
  merchantUrl: string;
  deviceChannel: string;
  requestorChallengePreference?: string;
  messageCategory: string;
  transactionIntent?: string;
  authenticationPurpose: string;
  billingCycle?: BillingCycle;
  orderItemDetails?: OrderItemDetails;
  purchasedGiftCardDetails?: PurchasedGiftCardDetails;
  userAccountDetails?: UserAccountDetails;
  priorThreeDSAuthentication?: PriorThreeDSAuthentication;
  shippingDetailsUsage?: ShippingDetailsUsage;
  suspiciousAccountActivity?: boolean;
  totalPurchasesSixMonthCount?: number;
  transactionCountForPreviousDay?: number;
  transactionCountForPreviousYear?: number;
  travelDetails?: TravelDetails;
  userLogin?: UserLogin;
  browserDetails?: BrowserDetails;
};

export interface SetupFn {
  (apiKey: string, setupOptions: SetupOptions, resultCallback: ResultCallback, closeCallback?: CloseCallback): void;
}

export interface Checkout {
  isOpen(): boolean;
  close(): void;
  showSuccessScreen(details?: string): void;
  showFailureScreen(details?: string): void;
}

export interface CloseCallback {
  (stage: string, expired: boolean): void;
}

export interface ResultCallback {
  (instance: Checkout, errorResponse: HostedErrorEntity, result: TokenizationResult): void;
}

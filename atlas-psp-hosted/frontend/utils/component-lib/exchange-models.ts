import { HostedErrorEntity } from './errors/hosted-error-entity';

export type TokenizeRequest = BasicRequest & {
  threeDSecure?: ThreeDSecure | ThreeDSecureV2;
};

export type SavedCardTokenizeRequest = BasicRequest & {
  threeDSecure?: ThreeDSecure;
  singleUseProfileToken: string;
};

export type SavedCard = {
  cvv: string;
  paymentToken: string;
};

export type ThreeDSecure = {
  amount: number;
  currency: string;
  accountId: number;
  merchantUrl: string;
};

export type ThreeDSecureV2 = ThreeDSecure & {
  deviceFingerprintingId: string;
  authenticationPurpose?: string;
  maxAuthorizationsForInstalmentPayment?: number;
  billingCycle?: {
    endDate?: string;
    frequency?: number;
  };
  electronicDelivery?: {
    email?: string;
    isElectronicDelivery?: boolean;
  };
  profile?: {
    email?: string;
    cellPhone?: string;
    phone?: string;
  };
  messageCategory?: string;
  requestorChallengePreference?: string;
  transactionIntent?: string;
  initialPurchaseTime?: string;
  orderItemDetails?: {
    preOrderItemAvailabilityDate?: string;
    reorderItemsIndicator?: string;
    shippingIndicator?: string;
    preOrderPurchaseIndicator?: string;
  };
  purchasedGiftCardDetails?: {
    amount?: number;
    count?: number;
    currency?: string;
  };
  userAccountDetails?: {
    addCardAttemptsForLastDay?: number;
    changedDate?: string;
    changedRange?: string;
    createdDate?: string;
    createdRange?: string;
    passwordChangedDate?: string;
    passwordChangedRange?: string;
    totalPurchasesSixMonthCount?: number;
    transactionCountForPreviousDay?: number;
    transactionCountForPreviousYear?: number;
    suspiciousAccountActivity?: boolean;
    shippingDetailsUsage?: {
      initialUsageDate?: string;
      initialUsageRange?: string;
      cardHolderNameMatch?: boolean;
    };
    paymentAccountDetails?: {
      createdDate?: string;
      createdRange?: string;
    };
    userLogin?: {
      data?: string;
      authenticationMethod?: string;
      time?: string;
    };
    travelDetails?: {
      departureDate?: string;
      passengerFirstName?: string;
      passengerLastName?: string;
      origin?: string;
      destination?: string;
      airlineCarrier?: string;
      isAirTravel?: boolean;
    };
    priorThreeDSAuthentication?: {
      data?: string;
      method?: string;
      time?: string;
      id?: string;
    };
  };
};

export type TokenizeResponse = BasicResponse & {
  threeDSecure: {
    id: string;
    acsURL: string;
    paReq: string;
  };
};

export type AuthenticationRequest = BasicRequest & {
  threeDSecureAuthentication: {
    paRes: string;
    accountId: number;
  };
};

export type ThreeDsV2Config = {
  merchantEnabled: boolean;
  brandsToDeviceFingerprint: string[];
};

export type ThreeDsV2Details = {
  tokenizeRequest: TokenizeRequest | SavedCardTokenizeRequest;
  brandsToDeviceFingerprint: string[];
  clientInfo: ClientInfo;
  apiKey: string;
  environment: string;
  cardBin?: string;
};

export type BasicRequest = {
  card: Card | SavedCard;
  billingAddress?: BillingAddress;
  shippingAddress?: ShippingAddress;
  useThreeDSecureVersion2?: boolean;
};

export type BasicResponse = {
  paymentToken?: string;
  error?: CustomerVaultError;
};

export type ErrorResponse = {
  customerVaultError?: CustomerVaultError;
  hostedError?: HostedErrorEntity;
  originalData?: string;
  status?: number;
};

export type CustomerVaultError = {
  code: string;
  fieldErrors: [
    {
      error: string;
      field: string;
    }
  ];
  links: [
    {
      href: string;
      rel: string;
    }
  ];
  message: string;
};

export type ClientInfo = {
  correlationId: string;
  apiKey?: string;
  version: string;
  invocationId?: string;
  appName: string;
  paymentMethodHeaders?: PaymentMethodHeaders;
};

export type Card = {
  cardNum: string;
  cardExpiry: {
    month: string;
    year: string;
  };
  cvv?: string;
  holderName?: string;
};

export type BillingAddress = {
  country: string;
  zip: string;
  state?: string;
  city?: string;
  street?: string;
  street2?: string;
  useAsShippingAddress?: boolean;
};

export type ShippingAddress = {
  recipientName?: string;
  city?: string;
  country?: string;
  zip?: string;
  street?: string;
  street2?: string;
  state?: string;
  shipMethod?: string;
};

export type DeviceFingerprintingResponse = {
  threatMetrixEnabled: boolean;
  threatMetrixOrgId?: string;
};

export type ThreeDSv2SdkInvocationOptions = {
  environment?: string;
  accountId: number;
  card: {
    cardBin: string;
  };
};

export type ThreeDSv2SdkChallengeOptions = {
  environment?: string;
  sdkChallengePayload: string;
};

export type PaymentMethodHeaders = {
  simulator?: string;
};

export type UnhandledError = {
  message: string;
  errorType: string;
  stack?: string;
  source?: string;
  lineNo?: number;
  colNo?: number;
};

export type TokenizeRequest = BasicRequest & {
  threeDSecure?: {
    amount: number
    currency: string
    accountId: number
    merchantUrl: string
  }
};

export type TokenizeResponse = BasicResponse & {
  threeDSecure: {
    id: string
    acsURL: string
    paReq: string
  }
};

export type AuthenticationRequest = BasicRequest & {
  threeDSecureAuthentication: {
    paRes: string
    accountId: number
  }
};

export type BasicRequest = {
  card: Card
  billingAddress?: BillingAddress
};

export type BasicResponse = {
  paymentToken?: string
  error: CustomerVaultError
};

export type CustomerVaultError = {
  code: string
  fieldErrors: [{
    error: string
    field: string
  }]
  links: [{
    href: string
    rel: string
  }]
  message: string
};

export type ClientInfo = {
  correlationId: string
  apiKey?: string
  version: string
  invocationId?: string
  appName: string
  paymentMethodHeaders?: string
};

export type Card = {
  cardNum: string
  cardExpiry: {
    month: string
    year: string
  }
  cvv?: string
  holderName?: string
};

type BillingAddress = {
  country: string
  zip: string
  state?: string
  city?: string
  street?: string
  street2?: string
};

export type DeviceFingerprintingResponse = {
    threatMetrixEnabled: boolean
    threatMetrixOrgId?: string
};

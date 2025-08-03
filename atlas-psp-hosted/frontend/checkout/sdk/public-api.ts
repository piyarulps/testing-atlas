import {
  Environment, HostedErrorEntity, PaymentMethodHeaders, ThreeDSv2Options,
} from 'hosted-utils';

export type SetupFn = (
  apiKey: string,
  setupOptions: SetupOptions,
  resultCallback: ResultCallback,
  closeCallback?: CloseCallback,
  modifySavedCardCallback?: ModifySavedCardCallback,
) => void;

export interface Checkout {
  isOpen(): boolean;
  close(): void;
  showSuccessScreen(additionalDetails?: string, title?: string, paymentDetails?: string): void;
  showFailureScreen(details?: string, title?: string): void;
}

export type CloseCallback = (stage: string) => void;

export type ResultCallback = (instance: Checkout, errorResponse: HostedErrorEntity, result: TokenizationResult) => void;

export type ModifySavedCardCallback = (instance: Checkout, result: ModifySavedCardResult) => void;

export type SetupOptions = {
  amount: number;
  currency: string;
  companyName: string;
  holderName?: string;
  environment?: string | Environment.ResourceUrls;
  imageUrl?: string;
  accounts?: AccountInformation;
  locale?: string;
  billingAddress?: BillingAddress;
  shippingAddress?: ShippingAddress;
  buttonColor?: string;
  buttonLabel?: string;
  preferredPaymentMethod?: string;
  paymentMethodDetails?: PaymentMehtodDetails;
  paymentMethodHeaders?: PaymentMethodHeaders;
  displayPaymentMethods?: string[];
  singleUseProfileToken?: string;
  showSaveCardCheckboxes?: boolean;
  hideAmount?: boolean;
  threeDS?: ThreeDSv2Options;
  maskCvv?: boolean;
};

export type PaymentMehtodDetails = {
  paysafecard?: PaysafecardDetail;
  paypal?: PayPalDetail;
};

export type PaysafecardDetail = {
  consumerId: string;
};

export type PayPalDetail = {
  shippingPreference: string;
};

export type AccountInformation = {
  CC: number;
};

export type BillingAddress = {
  city: string;
  country: string;
  zip: string;
  street: string;
  street2: string;
  state: string;
  useAsShippingAddress?: boolean;
};

export type ShippingAddress = {
  recipientName: string;
  city: string;
  country: string;
  zip: string;
  street: string;
  street2: string;
  state: string;
  shipMethod?: string;
};

export type TokenizationResult = {
  token: string;
  paymentMethod: string;
  saveInstrument?: boolean;
  setInstrumentAsDefault?: boolean;
};

export type ModifySavedCardResult = {
  paymentToken: string;
  action: string[];
};

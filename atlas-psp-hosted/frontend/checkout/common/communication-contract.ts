import {
  HostedErrorEntity, PaymentMethodHeaders, ThreeDSv2Options,
} from 'hosted-utils';

export namespace CommunicationEvent {
  export const LOADED = 'Loaded';
  export const CLOSE = 'Close';
  export const TOKENIZE_RESULT = 'TokenizationResult';
  export const THREEDS_FINISHED = 'ThreeDSFinished';
  export const CONFIGURATION = 'Configuration';
  export const FLOW_CONTROL_CLOSE = 'FlowControlClose';
  export const FLOW_CONTROL_SUCCESS = 'FlowControlSuccess';
  export const FLOW_CONTROL_FAILURE = 'FlowControlFailure';
  export const SAVED_CARD_MODIFICATION = 'SavedCardModfication';
}

export namespace PaymentTokenMetaInfo {
  export const DIRECT_DEBIT = 'DirectDebit';
  export const CARDS = 'Cards';
  export const INTERAC = 'Interac';
  export const PAYSAFECARD = 'Paysafecard';
  export const PAYPAL = 'PayPal';
}

export type TokenizationMessage = {
  error: HostedErrorEntity;
  token: string;
  paymentMethod: string;
  saveInstrument?: boolean;
  setInstrumentAsDefault?: boolean;
};

export type SetupConfigurationMessage = {
  apiKey: string;
  version: string;
  instanceId: string;
  options: Options;
};

export type ModifySavedCardMessage = {
  paymentToken: string;
  action: string[];
}

export enum ModifySavedCardAction {
  setAsDefault = 'setAsDefault',
  expiryDateModified = 'expiryDateModified',
  deleted = 'deleted',
}

export type Options = {
  amount: number;
  currency: string;
  companyName: string;
  merchantUrl: string;
  holderName?: string;
  environmentUrl?: string;
  imageUrl?: string;
  accounts?: AccountInformation;
  locale?: string;
  billingAddress?: BillingAddress;
  shippingAddress?: ShippingAddress;
  buttonColor?: string;
  buttonLabel?: string;
  preferredPaymentMethod?: string;
  paymentMethodDetails?: PaymentMethodDetails;
  paymentMethodHeaders?: PaymentMethodHeaders;
  displayPaymentMethods?: string[];
  singleUseProfileToken?: string;
  showSaveCardCheckboxes?: boolean;
  hideAmount?: boolean;
  threeDS?: ThreeDSv2Options;
  maskCvv?: boolean;
};

export type PaymentMethodDetails = {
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

export const PAYMENT_METHOD_VALID_VALUES: Array<string> = ['cards', 'directdebit', 'paysafecard', 'interac', 'paypal'];

import { Environment, HostedErrorEntity } from 'hosted-utils';

export const APPLEPAY = 'APPLEPAY';
export const PAYMENT_METHODS: string[] = [APPLEPAY];

export const WHITE_COLOR = 'white';
export const BLACK_COLOR = 'black';
export const WHITE_OUTLINE_COLOR = 'white-outline';
export const BUTTON_COLORS: string[] = [WHITE_COLOR, BLACK_COLOR, WHITE_OUTLINE_COLOR];

export const DEFAULT_TYPE = 'pay';
export const BUTTON_TYPES: string[] = [DEFAULT_TYPE, 'buy', 'donate'];

export type Options = {
  currency: string;
  amount: number;
  country: string;
  label: string;
  requestShippingAddress?: boolean;
  requestBillingAddress?: boolean;
  environment?: string | Environment.ResourceUrls;
};

export type ButtonOption = {
  paymentMethod: string;
  selector: string;
  color?: string;
  type?: string;
  supportedNetworks?: string[];
};

export type TokenizationResult = {
  paymentMethod: string;
  token: string;
  billingContact?: ContactAddress;
  shippingContact?: ContactAddress;
  card: Card;
};

export type ContactAddress = {
  name: string;
  email?: string;
  postalCode: string;
  countryCode: string;
  addressLines?: Array<string>;
  phoneNumber: string;
  locality?: string;
  administrativeArea?: string;
};

export interface TokenizationEvent {
  showSuccess: () => void;
  showFailure: () => void;
  result: TokenizationResult;
}

export type Card = {
  network: string;
  type: string;
  lastDigits: string;
};

export type InitFn = (apiKey: string, options: Options) => void;

export type UpdateOptionsFunction = (options: Options) => void;

export type CanMakePaymentFunctionCallback = (availablePaymentMethods: string[], error: HostedErrorEntity) => void;

export type CanMakePaymentFunction = (callback: CanMakePaymentFunctionCallback) => void;

export type ShowButtonsFunctionCallback = (displayedPaymentMethods: string[], error: HostedErrorEntity) => void;

export type ShowButtonsFunction = (
  buttonOptions: ButtonOption[] | ShowButtonsFunctionCallback,
  callback?: ShowButtonsFunctionCallback
) => void;

export type OnTokenizationFunctionCallback = (event: TokenizationEvent, error: HostedErrorEntity) => void;

export type OnTokenizationFunction = (callback: OnTokenizationFunctionCallback) => void;

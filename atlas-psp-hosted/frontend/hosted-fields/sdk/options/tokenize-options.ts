import { HostedFields } from 'sdk/hosted-fields';
import { HostedErrorEntity, ShippingAddress, ThreeDSv2Options } from 'hosted-utils';

export interface TokenizeOptions {
  threeDS?: ThreeDSOptions;
  vault?: VaultOptions;
}

export type ThreeDSOptions = ThreeDSv2Options & {
  amount: number;
  currency: string;
  accountId: number;
};

export interface VaultOptions {
  holderName?: string;
  billingAddress?: BillingAddress;
  shippingAddress?: ShippingAddress;
}

export interface TokenizationCallback {
  (instance: HostedFields, errorResponse: HostedErrorEntity, result: TokenizationResult): void;
}

export interface TokenizationResult {
  token: string;
}

export interface BillingAddress {
  country: string;
  zip: string;
  state?: string;
  city?: string;
  street?: string;
  street2?: string;
  useAsShippingAddress?: boolean;
}

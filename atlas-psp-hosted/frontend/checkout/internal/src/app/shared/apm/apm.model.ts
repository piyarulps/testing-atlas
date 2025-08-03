import { ClientInfo } from 'hosted-utils';
import { ShippingAddress } from 'common/communication-contract';

export type ApmPaymentLookup = {
  paymentToken: string;
  status: string;
  paymentType: string;
};

export type ApmTokenizationDataRequest = {
  apiKey: string;
  clientInfo: ClientInfo;
  body: ApmTokenization;
};

export type ApmTokenization = {
  amount: number;
  currencyCode: string;
  paymentType?: string;
  paysafecard?: ApmPaysafecardTokenization;
  paypal?: ApmPayPalTokenization;
  shippingAddress?: ShippingAddress;
  returnLinks: ApmLink[];
  merchantRefNum: string;
  accountId: string;
  locale?: string;
};

export type ApmPaysafecardTokenization = {
  consumerId: string;
};

export type ApmPayPalTokenization = {
  shippingPreference?: string;
};

export type ApmLink = {
  href: string;
  rel: string;
};

export type ApmError = {
  code?: string;
  fieldErrors?: [
    {
      error: string;
      field: string;
    }
  ];
  links?: [
    {
      href: string;
      rel: string;
    }
  ];
  message?: string;
  data?: string;
  status?: number;
};

export type ApmToken = {
  paymentToken: string;
  links: ApmLink[];
  gatewayResponse?: GatewayResponse;
};

export type GatewayResponse = {
  id: string;
};

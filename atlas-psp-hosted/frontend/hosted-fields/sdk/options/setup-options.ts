import { HostedFields } from 'sdk/hosted-fields';
import { Environment, HostedErrorEntity, Style } from 'hosted-utils';
import { FieldType, FieldTypeUtils } from 'common/field-type';

export interface MerchantField {
  selector?: string;
  placeholder?: string;
  accessibilityLabel?: string;
  accessibilityErrorMessage?: string;
  iframeTitle?: string;
  separator?: string;
  optional?: boolean;
  mask?: boolean;
}

export class Fields {
  [fieldName: number]: MerchantField;

  constructor(fieldsObject: { [fieldName: string]: MerchantField } = {}) {
    for (const field in fieldsObject) {
      const type: FieldType = FieldTypeUtils.fromString(field);
      this[type] = fieldsObject[field];
    }
  }
}

export interface SetupCallbackFn {
  (hostedFieldsInstance: HostedFields, error: HostedErrorEntity): any;
}

export interface TokenizationCallback {
  (instance: HostedFields, errorResponse: HostedErrorEntity, result: TokenizationResult): void;
}

export interface TokenizationResult {
  token: string;
}

export interface HostedFieldsOptions {
  environment?: string | Environment.ResourceUrls;
  fields?: { [fieldName: string]: MerchantField };
  style?: Style;
  initializationTimeout?: number;
}

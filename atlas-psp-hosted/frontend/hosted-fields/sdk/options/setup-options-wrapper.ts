import { Environment } from 'hosted-utils';
import { isEmptyObject } from 'common/utilities';
import { validateSetupOptions } from 'sdk/options/setup-options-validation';
import { Fields, HostedFieldsOptions } from 'sdk/options/setup-options';
import { FieldType, FieldTypeUtils } from 'common/field-type';

export class HostedFieldsOptionsWrapper {
  fields: Fields;

  constructor(public options: HostedFieldsOptions) {
    if (this.options === null || this.options === undefined) {
      this.options = {};
    }
    if (!isEmptyObject(this.options.fields)) {
      this.fields = new Fields(this.options.fields);
    }
  }

  validate(): void {
    validateSetupOptions(this);
  }

  environmentUrl(): string {
    return Environment.resolveEnvironmentUrl(this.options.environment);
  }

  assetsUrl(): string {
    return Environment.resolveAssetsUrl(this.options.environment);
  }

  getCardNumberSeparator(): string {
    if (
      this.fields
      && this.fields[FieldType.CardNumber]
      && Object.prototype.hasOwnProperty.call(this.fields[FieldType.CardNumber], 'separator')
    ) {
      const { separator } = this.fields[FieldType.CardNumber];
      return separator === null || separator === undefined ? '' : separator;
    }
    return ' ';
  }

  resolveSelectors(): { [fieldName: number]: string } {
    if (this.fields) {
      const fieldTypeToSelector: { [fieldName: number]: string } = [];
      for (const fieldType of FieldTypeUtils.all) {
        if (this.fields[fieldType]) {
          const { selector } = this.fields[fieldType];
          fieldTypeToSelector[fieldType] = selector || FIELD_CONTAINER_ATTRIBUTE_SELECTORS[fieldType];
        }
      }
      return fieldTypeToSelector;
    }
    return FIELD_CONTAINER_ATTRIBUTE_SELECTORS;
  }

  getIframeAccessibilityLabelForFieldType(fieldType: FieldType): string {
    if (!this.fields || !this.fields[fieldType]) {
      return DEFAULT_IFRAME_TITLES[fieldType];
    }
    const field = this.fields[fieldType];
    return field.accessibilityLabel || field.placeholder || DEFAULT_IFRAME_TITLES[fieldType];
  }

  getIframeAccessibilityErrorForFieldType(fieldType: FieldType): string {
    if (!this.fields || !this.fields[fieldType]) {
      return undefined;
    }
    const field = this.fields[fieldType];
    return field.accessibilityErrorMessage;
  }

  getIframeTitleForFieldType(fieldType: FieldType): string {
    if (!this.fields || !this.fields[fieldType]) {
      return undefined;
    }
    const field = this.fields[fieldType];
    return field.iframeTitle;
  }

  getInitializationTimeout(): number {
    return this.options.initializationTimeout || 5000;
  }

  getOptionalCvv(): boolean {
    if (
      this.fields
      && this.fields[FieldType.Cvv]
      && Object.prototype.hasOwnProperty.call(this.fields[FieldType.Cvv], 'optional')
    ) {
      return this.fields[FieldType.Cvv].optional;
    }
    return false;
  }

  getMaskCvv(): boolean {
    if (
      this.fields
      && this.fields[FieldType.Cvv]
      && Object.prototype.hasOwnProperty.call(this.fields[FieldType.Cvv], 'mask')
    ) {
      return this.fields[FieldType.Cvv].mask;
    }
    return false;
  }
}

export const FIELD_CONTAINER_ATTRIBUTE = 'paysafe';

const FIELD_CONTAINER_ATTRIBUTE_SELECTORS: { [fieldName: number]: string } = {};

FIELD_CONTAINER_ATTRIBUTE_SELECTORS[FieldType.CardNumber] = `[${FIELD_CONTAINER_ATTRIBUTE}=card-number]`;
FIELD_CONTAINER_ATTRIBUTE_SELECTORS[FieldType.Cvv] = `[${FIELD_CONTAINER_ATTRIBUTE}=cvv]`;
FIELD_CONTAINER_ATTRIBUTE_SELECTORS[FieldType.ExpiryDate] = `[${FIELD_CONTAINER_ATTRIBUTE}=expiry-date]`;
FIELD_CONTAINER_ATTRIBUTE_SELECTORS[FieldType.ExpiryMonth] = `[${FIELD_CONTAINER_ATTRIBUTE}=expiry-month]`;
FIELD_CONTAINER_ATTRIBUTE_SELECTORS[FieldType.ExpiryYear] = `[${FIELD_CONTAINER_ATTRIBUTE}=expiry-year]`;

const DEFAULT_IFRAME_TITLES: string[] = [];
DEFAULT_IFRAME_TITLES[FieldType.CardNumber] = 'Card number';
DEFAULT_IFRAME_TITLES[FieldType.Cvv] = 'CVV';
DEFAULT_IFRAME_TITLES[FieldType.ExpiryDate] = 'Card expiry date';
DEFAULT_IFRAME_TITLES[FieldType.ExpiryMonth] = 'Card expiry month';
DEFAULT_IFRAME_TITLES[FieldType.ExpiryYear] = 'Card expiry year';

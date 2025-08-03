import { FieldType } from 'common/field-type';
import { FIELD_CONTAINER_ATTRIBUTE, HostedFieldsOptionsWrapper } from 'sdk/options/setup-options-wrapper';

describe('[UNIT TEST] HostedFieldsOptionsWrapper.', () => {
  [
    undefined,
    null,
    {},
    { fields: {} },
    {
      fields: {
        cardNumber: {},
      },
    },
  ].forEach((options) => {
    it('getCardNumberSeparator should return space if separator is not set', () => {
      const optionsWrapper = new HostedFieldsOptionsWrapper(options as any);
      expect(optionsWrapper.getCardNumberSeparator()).toBe(' ');
    });
  });

  ['', ' ', '-', '___', {}, [], (): void => { /* empty function */ }].forEach((separator) => {
    const jsonSeparator = JSON.stringify(separator);
    it(`getCardNumberSeparator should return ${jsonSeparator} if separator is ${jsonSeparator}`, () => {
      const optionsWrapper = new HostedFieldsOptionsWrapper({
        fields: {
          cardNumber: {
            selector: 'card-number',
            separator,
          },
        } as any,
      });

      expect(optionsWrapper.getCardNumberSeparator()).toBe(separator as any);
    });
  });

  [null, undefined].forEach((separator) => {
    it(`getCardNumberSeparator should return empty string if separator is ${JSON.stringify(separator)}`, () => {
      const optionsWrapper = new HostedFieldsOptionsWrapper({
        fields: {
          cardNumber: {
            selector: 'card-number',
            separator,
          },
        },
      });

      expect(optionsWrapper.getCardNumberSeparator()).toBe('');
    });
  });

  it('should return all default selectors if no fields specified', () => {
    const optionsWrapper = new HostedFieldsOptionsWrapper({});

    const fieldTypeToSelector = optionsWrapper.resolveSelectors();
    expect(fieldTypeToSelector[FieldType.CardNumber]).toEqual(`[${FIELD_CONTAINER_ATTRIBUTE}=card-number]`);
    expect(fieldTypeToSelector[FieldType.Cvv]).toEqual(`[${FIELD_CONTAINER_ATTRIBUTE}=cvv]`);
    expect(fieldTypeToSelector[FieldType.ExpiryDate]).toEqual(`[${FIELD_CONTAINER_ATTRIBUTE}=expiry-date]`);
    expect(fieldTypeToSelector[FieldType.ExpiryMonth]).toEqual(`[${FIELD_CONTAINER_ATTRIBUTE}=expiry-month]`);
    expect(fieldTypeToSelector[FieldType.ExpiryYear]).toEqual(`[${FIELD_CONTAINER_ATTRIBUTE}=expiry-year]`);
  });

  it('should return default selectors for the specified fields without selectors', () => {
    const optionsWrapper = new HostedFieldsOptionsWrapper({
      fields: {
        cvv: { placeholder: 'CVV' },
        cardNumber: { placeholder: 'Card number' },
        expiryYear: { placeholder: 'Expiry year' },
        expiryMonth: { placeholder: 'Expiry month' },
      },
    });

    const fieldTypeToSelector = optionsWrapper.resolveSelectors();
    expect(fieldTypeToSelector[FieldType.CardNumber]).toEqual(`[${FIELD_CONTAINER_ATTRIBUTE}=card-number]`);
    expect(fieldTypeToSelector[FieldType.Cvv]).toEqual(`[${FIELD_CONTAINER_ATTRIBUTE}=cvv]`);
    expect(fieldTypeToSelector[FieldType.ExpiryMonth]).toEqual(`[${FIELD_CONTAINER_ATTRIBUTE}=expiry-month]`);
    expect(fieldTypeToSelector[FieldType.ExpiryYear]).toEqual(`[${FIELD_CONTAINER_ATTRIBUTE}=expiry-year]`);
    expect(fieldTypeToSelector[FieldType.ExpiryDate]).toBeUndefined();
  });

  it('should return actual selectors for the specified fields', () => {
    const optionsWrapper = new HostedFieldsOptionsWrapper({
      fields: {
        cvv: { selector: '#cvv' },
        cardNumber: { selector: '#card-number' },
        expiryDate: { selector: '#expiry-date' },
      },
    });

    const fieldTypeToSelector = optionsWrapper.resolveSelectors();
    expect(fieldTypeToSelector[FieldType.CardNumber]).toEqual('#card-number');
    expect(fieldTypeToSelector[FieldType.Cvv]).toEqual('#cvv');
    expect(fieldTypeToSelector[FieldType.ExpiryDate]).toEqual('#expiry-date');
    expect(fieldTypeToSelector[FieldType.ExpiryYear]).toBeUndefined();
    expect(fieldTypeToSelector[FieldType.ExpiryMonth]).toBeUndefined();
  });

  it('should return default iframe title if no placeholder specified', () => {
    const optionsWrapper = new HostedFieldsOptionsWrapper({
      fields: {
        cvv: { selector: '#cvv' },
        cardNumber: { selector: '#card-number' },
        expiryDate: { selector: '#expiry-date' },
      },
    });

    expect(optionsWrapper.getIframeAccessibilityLabelForFieldType(FieldType.CardNumber)).toEqual('Card number');
    expect(optionsWrapper.getIframeAccessibilityLabelForFieldType(FieldType.Cvv)).toEqual('CVV');
    expect(optionsWrapper.getIframeAccessibilityLabelForFieldType(FieldType.ExpiryDate)).toEqual('Card expiry date');
    expect(optionsWrapper.getIframeAccessibilityLabelForFieldType(FieldType.ExpiryMonth)).toEqual('Card expiry month');
    expect(optionsWrapper.getIframeAccessibilityLabelForFieldType(FieldType.ExpiryYear)).toEqual('Card expiry year');
  });

  it('should return placeholder for iframe title if placeholder is specified', () => {
    const optionsWrapper = new HostedFieldsOptionsWrapper({
      fields: {
        cvv: { selector: '#cvv', placeholder: 'cvv-title' },
        cardNumber: { selector: '#card-number', placeholder: 'card-number-title' },
        expiryDate: { selector: '#expiry-date', placeholder: 'expiry-date-title' },
        expiryMonth: { selector: '#expiry-month', placeholder: 'expiry-month-title' },
        expiryYear: { selector: '#expiry-year', placeholder: 'expiry-year-title' },
      },
    });

    expect(optionsWrapper.getIframeAccessibilityLabelForFieldType(FieldType.CardNumber)).toEqual('card-number-title');
    expect(optionsWrapper.getIframeAccessibilityLabelForFieldType(FieldType.Cvv)).toEqual('cvv-title');
    expect(optionsWrapper.getIframeAccessibilityLabelForFieldType(FieldType.ExpiryDate)).toEqual('expiry-date-title');
    expect(optionsWrapper.getIframeAccessibilityLabelForFieldType(FieldType.ExpiryMonth)).toEqual('expiry-month-title');
    expect(optionsWrapper.getIframeAccessibilityLabelForFieldType(FieldType.ExpiryYear)).toEqual('expiry-year-title');
  });

  it('should return undefined if no accessibilityErrorMessage specified', () => {
    const optionsWrapper = new HostedFieldsOptionsWrapper({
      fields: {
        cvv: { selector: '#cvv' },
        cardNumber: { selector: '#card-number' },
        expiryDate: { selector: '#expiry-date' },
      },
    });

    expect(optionsWrapper.getIframeAccessibilityErrorForFieldType(FieldType.CardNumber)).toBeUndefined();
    expect(optionsWrapper.getIframeAccessibilityErrorForFieldType(FieldType.Cvv)).toBeUndefined();
    expect(optionsWrapper.getIframeAccessibilityErrorForFieldType(FieldType.ExpiryDate)).toBeUndefined();
    expect(optionsWrapper.getIframeAccessibilityErrorForFieldType(FieldType.ExpiryMonth)).toBeUndefined();
    expect(optionsWrapper.getIframeAccessibilityErrorForFieldType(FieldType.ExpiryYear)).toBeUndefined();
  });

  it('should return value if accessibilityErrorMessage specified', () => {
    const optionsWrapper = new HostedFieldsOptionsWrapper({
      fields: {
        cvv: { selector: '#cvv', accessibilityErrorMessage: 'cvv-title' },
        cardNumber: { selector: '#card-number', accessibilityErrorMessage: 'card-number-title' },
        expiryDate: { selector: '#expiry-date', accessibilityErrorMessage: 'expiry-date-title' },
        expiryMonth: { selector: '#expiry-month', accessibilityErrorMessage: 'expiry-month-title' },
        expiryYear: { selector: '#expiry-year', accessibilityErrorMessage: 'expiry-year-title' },
      },
    });

    expect(optionsWrapper.getIframeAccessibilityErrorForFieldType(FieldType.CardNumber)).toEqual('card-number-title');
    expect(optionsWrapper.getIframeAccessibilityErrorForFieldType(FieldType.Cvv)).toEqual('cvv-title');
    expect(optionsWrapper.getIframeAccessibilityErrorForFieldType(FieldType.ExpiryDate)).toEqual('expiry-date-title');
    expect(optionsWrapper.getIframeAccessibilityErrorForFieldType(FieldType.ExpiryMonth)).toEqual('expiry-month-title');
    expect(optionsWrapper.getIframeAccessibilityErrorForFieldType(FieldType.ExpiryYear)).toEqual('expiry-year-title');
  });

  it('should return undefined if no iframeTitle specified', () => {
    const optionsWrapper = new HostedFieldsOptionsWrapper({
      fields: {
        cvv: { selector: '#cvv' },
        cardNumber: { selector: '#card-number' },
        expiryDate: { selector: '#expiry-date' },
      },
    });

    expect(optionsWrapper.getIframeTitleForFieldType(FieldType.CardNumber)).toBeUndefined();
    expect(optionsWrapper.getIframeTitleForFieldType(FieldType.Cvv)).toBeUndefined();
    expect(optionsWrapper.getIframeTitleForFieldType(FieldType.ExpiryDate)).toBeUndefined();
    expect(optionsWrapper.getIframeTitleForFieldType(FieldType.ExpiryMonth)).toBeUndefined();
    expect(optionsWrapper.getIframeTitleForFieldType(FieldType.ExpiryYear)).toBeUndefined();
  });

  it('should return value if iframeTitle specified', () => {
    const optionsWrapper = new HostedFieldsOptionsWrapper({
      fields: {
        cvv: { selector: '#cvv', iframeTitle: 'cvv-title' },
        cardNumber: { selector: '#card-number', iframeTitle: 'card-number-title' },
        expiryDate: { selector: '#expiry-date', iframeTitle: 'expiry-date-title' },
        expiryMonth: { selector: '#expiry-month', iframeTitle: 'expiry-month-title' },
        expiryYear: { selector: '#expiry-year', iframeTitle: 'expiry-year-title' },
      },
    });

    expect(optionsWrapper.getIframeTitleForFieldType(FieldType.CardNumber)).toEqual('card-number-title');
    expect(optionsWrapper.getIframeTitleForFieldType(FieldType.Cvv)).toEqual('cvv-title');
    expect(optionsWrapper.getIframeTitleForFieldType(FieldType.ExpiryDate)).toEqual('expiry-date-title');
    expect(optionsWrapper.getIframeTitleForFieldType(FieldType.ExpiryMonth)).toEqual('expiry-month-title');
    expect(optionsWrapper.getIframeTitleForFieldType(FieldType.ExpiryYear)).toEqual('expiry-year-title');
  });

  it('should return default initialization timeout if none is specified', () => {
    const optionsWrapper = new HostedFieldsOptionsWrapper({});

    expect(optionsWrapper.getInitializationTimeout()).toEqual(5000);
  });

  it('should return the specified initialization timeout', () => {
    const optionsWrapper = new HostedFieldsOptionsWrapper({
      initializationTimeout: 3456,
    });

    expect(optionsWrapper.getInitializationTimeout()).toEqual(3456);
  });

  it('should return optional cvv parameter true', () => {
    const optionsWrapper = new HostedFieldsOptionsWrapper({
      fields: {
        cvv: { selector: '#cvv', optional: true },
      },
    });
    expect(optionsWrapper.getOptionalCvv()).toBe(true);
  });

  it('should return optional cvv parameter false, if not provided', () => {
    const optionsWrapper = new HostedFieldsOptionsWrapper({});
    expect(optionsWrapper.getOptionalCvv()).toBe(false);
  });

  it('should return mask cvv parameter true', () => {
    const optionsWrapper = new HostedFieldsOptionsWrapper({
      fields: {
        cvv: { selector: '#cvv', mask: true },
      },
    });
    expect(optionsWrapper.getMaskCvv()).toBe(true);
  });

  it('should return mask cvv parameter false, if not provided', () => {
    const optionsWrapper = new HostedFieldsOptionsWrapper({});
    expect(optionsWrapper.getMaskCvv()).toBe(false);
  });
});

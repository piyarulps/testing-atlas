import { HostedFieldsOptionsWrapper } from 'sdk/options/setup-options-wrapper';
import {
  BasicValidation, CssProperties, Environment, HostedError, Style,
} from 'hosted-utils';
import { Fields, HostedFieldsOptions } from 'sdk/options/setup-options';
import { FieldType, FieldTypeUtils } from 'common/field-type';

const ALLOWED_CARD_NUMBER_SEPARATORS = ['-', ' ', ''];
const CVV_FIELDS = ['optional', 'mask'];

export function validateSetupOptions(optionsWrapper: HostedFieldsOptionsWrapper): void {
  validateRootOptions(optionsWrapper.options);
  validateFieldOptions(optionsWrapper);
  validateStyleOptions(optionsWrapper.options.style);
  Environment.validate(optionsWrapper.options.environment);
}

function validateRootOptions(options: HostedFieldsOptions): void {
  if (!BasicValidation.isObject(options)) {
    throw HostedError.createInvalidOptionsArgumentError();
  }
  if (
    !BasicValidation.isOptionalNumber(options.initializationTimeout)
    || (BasicValidation.isProvided(options.initializationTimeout) && options.initializationTimeout < 1)
  ) {
    throw HostedError.createInvalidInitializationTimeout();
  }
}

function validateFieldOptions(optionsWrapper: HostedFieldsOptionsWrapper): void {
  const fieldTypeToSelector = validateAndResolveSelectors(optionsWrapper);
  const fieldTypeToContainers = getContainers(fieldTypeToSelector);
  validateFieldsContainers(fieldTypeToContainers);
  validatePlaceholders(optionsWrapper.fields);
  validateAccessibilityLabels(optionsWrapper.fields);
  validateAccessibilityErrorMessage(optionsWrapper.fields);
  validateIframeTitle(optionsWrapper.fields);
  validateCardNumberSeparator(optionsWrapper);
  validateOptionalCvv(optionsWrapper);
  validateFieldsForInvalidParameters(optionsWrapper.fields);
  validateMaskCvv(optionsWrapper);
}

function validateStyleOptions(styles: Style): void {
  if (styles) {
    if (!BasicValidation.isObject(styles)) {
      throw HostedError.createInvalidStyleOptionsError();
    }
    for (const styleName in styles) {
      const cssProperties = styles[styleName];
      validateCssProperties(styleName, cssProperties as CssProperties);
    }
  }
}

function validateAndResolveSelectors(optionsWrapper: HostedFieldsOptionsWrapper): { [fieldName: number]: string } {
  const { fields } = optionsWrapper;
  validateFieldsSelectors(fields);
  return optionsWrapper.resolveSelectors();
}

function validateFieldsSelectors(fields: Fields): void {
  if (fields) {
    let allFieldsHaveSelectors = true;
    let noFieldHasSelector = true;
    for (const fieldType of FieldTypeUtils.all) {
      if (fields[fieldType]) {
        if (fields[fieldType].selector) {
          noFieldHasSelector = false;
        } else {
          allFieldsHaveSelectors = false;
        }
      }
    }
    if (!allFieldsHaveSelectors && !noFieldHasSelector) {
      throw HostedError.createInvalidSelectorsConfigurationError();
    }
  }
}

function getContainers(fieldTypeToSelector: { [fieldName: number]: string }): NodeList[] {
  const fieldTypeToContainers: NodeList[] = [];
  for (const fieldType of FieldTypeUtils.all) {
    fieldTypeToContainers[fieldType] = document.querySelectorAll(fieldTypeToSelector[fieldType]);
  }
  return fieldTypeToContainers;
}

function validateFieldsContainers(fieldTypeToContainers: NodeList[]): void {
  validateElementMatch(fieldTypeToContainers[FieldType.CardNumber], FieldType.CardNumber);
  validateSingleElementMatch(fieldTypeToContainers[FieldType.CardNumber], FieldType.CardNumber);

  validateElementMatch(fieldTypeToContainers[FieldType.Cvv], FieldType.Cvv);
  validateSingleElementMatch(fieldTypeToContainers[FieldType.Cvv], FieldType.Cvv);

  validateExpiryDateConfiguration(
    fieldTypeToContainers[FieldType.ExpiryDate],
    fieldTypeToContainers[FieldType.ExpiryMonth],
    fieldTypeToContainers[FieldType.ExpiryYear],
  );

  validateUniqueContainers(fieldTypeToContainers);
}

function validateCssProperties(styleName: string, cssProperties: CssProperties): void {
  if (cssProperties) {
    if (!BasicValidation.isObject(cssProperties)) {
      throw HostedError.createCssSelectorValueNotAnObject(styleName);
    }
    for (const cssPropertyName in cssProperties) {
      const cssProperty = cssProperties[cssPropertyName];
      if (!BasicValidation.isOptionalString(cssProperty) && !BasicValidation.isOptionalNumber(cssProperty)) {
        throw HostedError.createCssPropertyShouldStringOrNumber(styleName, cssPropertyName);
      }
    }
  }
}

function validateExpiryDateConfiguration(
  expiryDateContainers: NodeList,
  expiryMonthContainers: NodeList,
  expiryYearContainers: NodeList,
): void {
  if (expiryMonthContainers.length === 0 && expiryYearContainers.length === 0) {
    validateElementMatch(expiryDateContainers, FieldType.ExpiryDate);
    validateSingleElementMatch(expiryDateContainers, FieldType.ExpiryDate);
  } else if (expiryDateContainers.length) {
    throw HostedError.createMixedExpiryDateConfigurationError();
  } else {
    validateElementMatch(expiryMonthContainers, FieldType.ExpiryMonth);
    validateSingleElementMatch(expiryMonthContainers, FieldType.ExpiryMonth);

    validateElementMatch(expiryYearContainers, FieldType.ExpiryYear);
    validateSingleElementMatch(expiryYearContainers, FieldType.ExpiryYear);
  }
}

function validateElementMatch(containers: NodeList, fieldType: FieldType): void {
  if (containers.length === 0) {
    throw HostedError.createNoContainerElementFoundError(FieldTypeUtils.humanize(fieldType));
  }
}

function validateSingleElementMatch(containers: NodeList, fieldType: FieldType): void {
  if (containers.length > 1) {
    throw HostedError.createMoreThanOneContainerFoundError(FieldTypeUtils.humanize(fieldType));
  }
}

function validateUniqueContainers(fieldTypeToContainers: NodeList[]): void {
  const fieldTypeToContainer: Node[] = [];
  for (const fieldType of FieldTypeUtils.all) {
    const container = fieldTypeToContainers[fieldType][0];
    if (container) {
      const containerIndex = fieldTypeToContainer.indexOf(container);
      if (containerIndex !== -1) {
        const firstField = FieldTypeUtils.humanize(fieldType);
        const secondField = FieldTypeUtils.humanize(containerIndex);
        throw HostedError.createSameContainerFoundForError(firstField, secondField);
      }
      fieldTypeToContainer[fieldType] = container;
    }
  }
}

function validatePlaceholders(fields: Fields): void {
  if (fields) {
    for (const fieldType of FieldTypeUtils.all) {
      const field = fields[fieldType];
      if (field && !BasicValidation.isOptionalString(field.placeholder)) {
        throw HostedError.createPlaceholderShouldBeStringError(FieldTypeUtils.humanize(fieldType));
      }
    }
  }
}

function validateAccessibilityLabels(fields: Fields): void {
  if (fields) {
    for (const fieldType of FieldTypeUtils.all) {
      const field = fields[fieldType];
      if (field && !BasicValidation.isOptionalString(field.accessibilityLabel)) {
        throw HostedError.createAccessibilityLabelShouldBeStringError(FieldTypeUtils.humanize(fieldType));
      }
    }
  }
}

function validateAccessibilityErrorMessage(fields: Fields): void {
  if (fields) {
    for (const fieldType of FieldTypeUtils.all) {
      const field = fields[fieldType];
      if (field && !BasicValidation.isOptionalString(field.accessibilityErrorMessage)) {
        throw HostedError.createAccessibilityErrorMessageShouldBeStringError(FieldTypeUtils.humanize(fieldType));
      }
    }
  }
}

function validateIframeTitle(fields: Fields): void {
  if (fields) {
    for (const fieldType of FieldTypeUtils.all) {
      const field = fields[fieldType];
      if (field && !BasicValidation.isOptionalString(field.iframeTitle)) {
        throw HostedError.createIframeTitleShouldBeStringError(FieldTypeUtils.humanize(fieldType));
      }
    }
  }
}

function validateCardNumberSeparator(optionsWrapper: HostedFieldsOptionsWrapper): void {
  const separator = optionsWrapper.getCardNumberSeparator();
  if (!BasicValidation.isString(separator)) {
    throw HostedError.createCardNumberSeparatorShouldBeStringError();
  } else if (ALLOWED_CARD_NUMBER_SEPARATORS.indexOf(separator) === -1) {
    throw HostedError.createInvalidCardNumberSeparatorError();
  }
}

function validateOptionalCvv(optionsWrapper: HostedFieldsOptionsWrapper): void {
  const optionalCvv = optionsWrapper.getOptionalCvv();
  if (!BasicValidation.isOptionalBoolean(optionalCvv)) {
    throw HostedError.createInvalidOptionalCvvProvidedError();
  }
}

function validateFieldsForInvalidParameters(fields: Fields): void {
  if (fields) {
    for (const fieldType of FieldTypeUtils.all) {
      for (const cvvField of CVV_FIELDS) {
        if (
          fieldType !== FieldType.Cvv
          && fields[fieldType]
          && Object.prototype.hasOwnProperty.call(fields[fieldType], cvvField)
        ) {
          throw HostedError.createInvalidFieldParameterError(FieldTypeUtils.humanize(fieldType), cvvField);
        }
      }
    }
  }
}

function validateMaskCvv(optionsWrapper: HostedFieldsOptionsWrapper): void {
  const maskCvv = optionsWrapper.getMaskCvv();
  if (!BasicValidation.isOptionalBoolean(maskCvv)) {
    throw HostedError.createTokenizeInvalidFieldsError([
      {
        field: 'fields.cvv.mask',
        message: 'should be a valid boolean',
      },
    ]);
  }
}

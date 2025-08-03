import { constructLogDetails } from 'common/utilities';
import { instanceContext } from 'common/instance-context';
import {
  CustomerVaultError, FieldError, HostedError, HostedErrorEntity, Logger, LogMessage,
} from 'hosted-utils';
import { FieldType, FieldTypeUtils } from 'common/field-type';

const FIELDS_ERROR_MAPPING: { [field: string]: () => HostedErrorEntity } = {
  'card.holderName': HostedError.createInvalidHolderNameError,
  'billingAddress.country': HostedError.createInvalidBillingAddressCountryError,
  'card.billingAddress.country': HostedError.createInvalidBillingAddressCountryError,
  'billingAddress.zip': HostedError.createInvalidBillingAddressZipError,
  'card.billingAddress.zip': HostedError.createInvalidBillingAddressZipError,
  state: HostedError.createInvalidBillingAddressStateError,
  'billingAddress.state': HostedError.createInvalidBillingAddressStateError,
  'card.billingAddress.state': HostedError.createInvalidBillingAddressStateError,
  city: HostedError.createInvalidBillingAddressCityError,
  'billingAddress.city': HostedError.createInvalidBillingAddressCityError,
  'card.billingAddress.city': HostedError.createInvalidBillingAddressCityError,
  street: HostedError.createInvalidBillingAddressStreetError,
  'billingAddress.street': HostedError.createInvalidBillingAddressStreetError,
  'card.billingAddress.street': HostedError.createInvalidBillingAddressStreetError,
  street2: HostedError.createInvalidBillingAddressStreet2Error,
  'billingAddress.street2': HostedError.createInvalidBillingAddressStreet2Error,
  'card.billingAddress.street2': HostedError.createInvalidBillingAddressStreet2Error,
  accountId: HostedError.createAccountConfigurationError,
};

export class AjaxHandler {
  public static readonly CARD_FIELDS_ERRORS_MAPPING: { [field: string]: (invalidFields: FieldError[]) => void } = {
    cvv: AjaxHandler.addCvvAsInvalidField,
    'card.cvv': AjaxHandler.addCvvAsInvalidField,
    cardNum: AjaxHandler.addCardNumAsInvalidField,
    'card.cardNum': AjaxHandler.addCardNumAsInvalidField,
    cardExpiry: AjaxHandler.addCardExpiryAsInvalidField,
    'card.cardExpiry': AjaxHandler.addCardExpiryAsInvalidField,
    'card.cardExpiry.month': AjaxHandler.addExpiryMonthAsInvalidField,
    'card.cardExpiry.year': AjaxHandler.addExpiryYearAsInvalidField,
  };

  public static handleError(
    errorResponse: CustomerVaultError,
    data: string,
    status: number,
    instanceId: string,
  ): HostedErrorEntity {
    if (errorResponse) {
      return AjaxHandler.resolveBackendError(errorResponse);
    }
    if (status) {
      Logger.log(LogMessage.createParsingResponseErrorMessage(data), constructLogDetails(instanceId));
      return HostedError.createInvalidResponseError();
    }
    return HostedError.createNoResponseFromServerError();
  }

  private static resolveBackendError(error: CustomerVaultError): HostedErrorEntity {
    if (error.fieldErrors) {
      for (const fieldError of error.fieldErrors) {
        const errorGenerationFunction = FIELDS_ERROR_MAPPING[fieldError.field];
        if (errorGenerationFunction) {
          return errorGenerationFunction();
        }
      }
      return HostedError.createTokenizeInvalidFieldsError(AjaxHandler.getInvalidFields(error));
    }
    return HostedError.createCustomerVaultError(error.code, error.message);
  }

  private static getInvalidFields(error: CustomerVaultError): FieldError[] {
    const invalidFields = new Array<FieldError>();
    for (const fieldError of error.fieldErrors) {
      if (fieldError.field.startsWith('threeDSecure')) {
        const fieldName = fieldError.field.replace('threeDSecure', 'threeDS');
        invalidFields.push({ field: fieldName, message: fieldError.error });
      } else if (AjaxHandler.CARD_FIELDS_ERRORS_MAPPING[fieldError.field]) {
        AjaxHandler.CARD_FIELDS_ERRORS_MAPPING[fieldError.field](invalidFields);
      }
    }
    return invalidFields;
  }

  private static addCvvAsInvalidField(invalidFields: FieldError[]): void {
    invalidFields.push({ field: FieldTypeUtils.humanize(FieldType.Cvv), message: 'invalid value' });
  }

  private static addCardNumAsInvalidField(invalidFields: FieldError[]): void {
    invalidFields.push({ field: FieldTypeUtils.humanize(FieldType.CardNumber), message: 'invalid value' });
  }

  private static addCardExpiryAsInvalidField(invalidFields: FieldError[]): void {
    if (instanceContext.forInstanceId().hasExpiryDate) {
      invalidFields.push({ field: FieldTypeUtils.humanize(FieldType.ExpiryDate), message: 'invalid value' });
    } else {
      invalidFields.push({ field: FieldTypeUtils.humanize(FieldType.ExpiryMonth), message: 'invalid value' });
      invalidFields.push({ field: FieldTypeUtils.humanize(FieldType.ExpiryYear), message: 'invalid value' });
    }
  }

  private static addExpiryMonthAsInvalidField(invalidFields: FieldError[]): void {
    if (instanceContext.forInstanceId().hasExpiryDate) {
      invalidFields.push({ field: FieldTypeUtils.humanize(FieldType.ExpiryDate), message: 'invalid value' });
    } else {
      invalidFields.push({ field: FieldTypeUtils.humanize(FieldType.ExpiryMonth), message: 'invalid value' });
    }
  }

  private static addExpiryYearAsInvalidField(invalidFields: FieldError[]): void {
    if (instanceContext.forInstanceId().hasExpiryDate) {
      invalidFields.push({ field: FieldTypeUtils.humanize(FieldType.ExpiryDate), message: 'invalid value' });
    } else {
      invalidFields.push({ field: FieldTypeUtils.humanize(FieldType.ExpiryYear), message: 'invalid value' });
    }
  }
}

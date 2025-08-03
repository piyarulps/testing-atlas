import { Injectable } from '@angular/core';
import { InternalLoggerService } from 'internal/src/app/shared/services/internal-logger.service';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { CommunicationError, ErrorType } from 'internal/src/app/shared/helpers/error-mapping.helper';
import {
  CustomerVaultError, FieldError, HostedError, HostedErrorEntity, LogMessage,
} from 'hosted-utils';

const BILLING_ERROR_MAPPING: { [field: string]: () => HostedErrorEntity } = {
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
};

const FIELDS_ERRORS_MAPPING: { [field: string]: string } = {
  cvv: 'cvv',
  'card.cvv': 'cvv',
  cardNum: 'card',
  'card.cardNum': 'card',
  cardExpiry: 'date',
  'card.cardExpiry': 'date',
  'card.cardExpiry.month': 'date',
  'card.cardExpiry.year': 'date',
  'cardExpiry.month': 'date',
  'cardExpiry.year': 'date',
  'card.holderName': 'name',
};

const THREEDS_GENERAL_ERRORS: string[] = ['9039', '9040'];
const EXPIRED_TOKEN_ERRORS: string[] = ['9107'];

@Injectable()
export class ErrorHandlerService {
  constructor(private setupConfigProvider: SetupConfigProvider, private logger: InternalLoggerService) {}

  handleBackendError(errorResponse: CustomerVaultError, data: string, status: number): CommunicationError {
    if (errorResponse) {
      if (THREEDS_GENERAL_ERRORS.indexOf(errorResponse.code) !== -1) {
        return {
          message: this.setupConfigProvider.translation.threedsFailError + this.setupConfigProvider.instanceId,
          type: ErrorType.Display,
        };
      }
      if (EXPIRED_TOKEN_ERRORS.indexOf(errorResponse.code) !== -1) {
        return {
          title: this.setupConfigProvider.translation.sessionExpiredFailureTitle,
          message: this.setupConfigProvider.translation.sessionExpiredError,
          type: ErrorType.Display,
        };
      }
      return this.resolveBackendError(errorResponse);
    }
    if (status) {
      this.logger.log(LogMessage.createParsingResponseErrorMessage(data));
    }
    return {
      message: this.setupConfigProvider.translation.connectionError,
      type: ErrorType.Display,
    };
  }

  private resolveBackendError(error: CustomerVaultError): CommunicationError {
    if (error.fieldErrors) {
      for (const fieldError of error.fieldErrors) {
        const errorGenerationFunction: Function = BILLING_ERROR_MAPPING[fieldError.field];
        if (errorGenerationFunction) {
          return { error: errorGenerationFunction(), type: ErrorType.Callback };
        }
      }
      const invalidFieldsError: CommunicationError = this.resolveInvalidFieldsError(error);
      if (invalidFieldsError) {
        return invalidFieldsError;
      }
    }
    return {
      error: HostedError.createCustomerVaultError(error.code, error.message),
      type: ErrorType.Callback,
    };
  }

  private resolveInvalidFieldsError = (error: CustomerVaultError): CommunicationError => {
    const threeDsV2InvalidFields: Array<FieldError> = new Array<FieldError>();
    const fields: string[] = [];
    for (const fieldError of error.fieldErrors) {
      const invalidField: string = FIELDS_ERRORS_MAPPING[fieldError.field];
      if (invalidField) {
        fields.push(invalidField);
      } else if (fieldError.field.startsWith('threeDSecure')) {
        threeDsV2InvalidFields.push({
          field: fieldError.field.replace('threeDSecure', 'threeDS'),
          message: fieldError.error,
        });
      }
    }
    if (threeDsV2InvalidFields.length > 0) {
      return {
        error: HostedError.createTokenizeInvalidFieldsError(threeDsV2InvalidFields),
        type: ErrorType.Callback,
      };
    }
    if (fields.length > 0) {
      return { invalidFields: fields, type: ErrorType.Fields };
    }
  };
}

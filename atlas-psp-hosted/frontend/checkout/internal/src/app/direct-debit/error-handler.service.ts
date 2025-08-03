import { Injectable } from '@angular/core';
import { InternalLoggerService } from 'internal/src/app/shared/services/internal-logger.service';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { CommunicationError, ErrorType } from 'internal/src/app/shared/helpers/error-mapping.helper';
import { CustomerVaultError, HostedError, LogMessage } from 'hosted-utils';

const FIELDS_ERRORS_MAPPING: { [field: string]: string } = {
  'bankAccount.accountNumber': 'account-number',
  accountNumber: 'account-number',
  'billingAddress.city': 'city',
  city: 'city',
  'billingAddress.street': 'street',
  street: 'street',
  'billingAddress.zip': 'zip',
  zip: 'zip',
  'bankAccount.accountHolderName': 'account-holder-name',
  accountHolderName: 'account-holder-name',
  'bankAccount.institutionId': 'institution-id',
  institutionId: 'institution-id',
  'bankAccount.transitNumber': 'transit-number',
  transitNumber: 'transit-number',
  'bankAccount.routingNumber': 'routing-number',
  routingNumber: 'routing-number',
  'achBankAccount.accountType': 'account-type',
  accountType: 'account-type',
};

@Injectable()
export class ErrorHandlerService {
  constructor(private setupConfigProvider: SetupConfigProvider, private logger: InternalLoggerService) {}

  handleBackendError = (errorResponse: CustomerVaultError, data: string, status: number): CommunicationError => {
    if (errorResponse) {
      return this.resolveBackendError(errorResponse);
    }
    if (status) {
      this.logger.log(LogMessage.createParsingResponseErrorMessage(data));
    }
    return {
      message: this.setupConfigProvider.translation.connectionError,
      type: ErrorType.Display,
    };
  };

  private resolveBackendError = (error: CustomerVaultError): CommunicationError => {
    if (error.fieldErrors) {
      const fields: string[] = error.fieldErrors
        .filter((fieldError: any) =>
          FIELDS_ERRORS_MAPPING[fieldError.field])
        .map((fieldError: any) =>
          FIELDS_ERRORS_MAPPING[fieldError.field]);
      if (fields.length) {
        return { invalidFields: fields, type: ErrorType.Fields };
      }
    }
    return {
      error: HostedError.createCustomerVaultError(error.code, error.message),
      type: ErrorType.Callback,
    };
  };
}

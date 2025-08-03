import { HostedError } from '../errors/error';
import { HostedErrorEntity } from '../errors/hosted-error-entity';
import { CustomerVaultError, ErrorResponse } from '../exchange-models';

export class ErrorHandler {
  private static readonly ERROR_CODES_MAPPING: { [field: string]: () => HostedErrorEntity } = {
    5000: HostedError.createInvalidApiKeyError,
    5275: HostedError.createInvalidApiKeyError,
    5276: HostedError.createInvalidApiKeyError,
    5277: HostedError.createInvalidApiKeyError,
    5278: HostedError.createInvalidApiKeyError,
    5279: HostedError.createInvalidApiKeyError,
    5280: HostedError.createInvalidApiKeyError,
    5001: HostedError.createInvalidCurrencyError,
    5003: HostedError.createInvalidAmountError,
    5010: HostedError.createInvalidCountryError,
  };

  public static handleBackendError(errorResponse: CustomerVaultError, data: string, status: number): ErrorResponse {
    if (errorResponse && ErrorHandler.ERROR_CODES_MAPPING[errorResponse.code]) {
      return {
        hostedError: ErrorHandler.ERROR_CODES_MAPPING[errorResponse.code](),
      };
    }
    return {
      customerVaultError: errorResponse,
      originalData: data,
      status,
    };
  }
}

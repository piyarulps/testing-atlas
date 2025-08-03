/* eslint-disable no-loop-func */
import { CustomerVaultError } from 'component-lib/exchange-models';
import { ErrorHandler } from 'component-lib/3-d-secure-v2/error-handler';
import { HostedError } from 'component-lib/errors/error';

describe('Error handler', () => {
  const STATUS = 400;
  const ORIGINAL_DATA = 'Error';

  let customerVaultError: CustomerVaultError;

  beforeEach(() => {
    customerVaultError = {
      code: undefined,
      fieldErrors: undefined,
      message: undefined,
      links: undefined,
    };
  });

  for (const code of ['5000', '5275', '5276', '5277', '5278', '5279', '5280']) {
    it('should return invalid api key error', () => {
      customerVaultError.code = code;

      const error = ErrorHandler.handleBackendError(customerVaultError, ORIGINAL_DATA, STATUS);

      expect(error).toEqual({ hostedError: HostedError.createInvalidApiKeyError() });
    });
  }

  it('should return invalid currency error', () => {
    customerVaultError.code = '5001';

    const error = ErrorHandler.handleBackendError(customerVaultError, ORIGINAL_DATA, STATUS);

    expect(error).toEqual({ hostedError: HostedError.createInvalidCurrencyError() });
  });

  it('should return invalid amount error', () => {
    customerVaultError.code = '5003';

    const error = ErrorHandler.handleBackendError(customerVaultError, ORIGINAL_DATA, STATUS);

    expect(error).toEqual({ hostedError: HostedError.createInvalidAmountError() });
  });

  it('should return invalid country error', () => {
    customerVaultError.code = '5010';

    const error = ErrorHandler.handleBackendError(customerVaultError, ORIGINAL_DATA, STATUS);

    expect(error).toEqual({ hostedError: HostedError.createInvalidCountryError() });
  });

  it('should return cutomerVault error', () => {
    customerVaultError.code = '5068';
    customerVaultError.message = 'Invalid expiry month';

    const error = ErrorHandler.handleBackendError(customerVaultError, ORIGINAL_DATA, STATUS);

    expect(error).toEqual({
      customerVaultError,
      originalData: ORIGINAL_DATA,
      status: STATUS,
    });
  });
});

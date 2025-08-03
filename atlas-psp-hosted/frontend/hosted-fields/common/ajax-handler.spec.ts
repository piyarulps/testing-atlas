import { AjaxHandler } from 'common/ajax-handler';
import { instanceContext } from 'common/instance-context';
import { HostedError, Logger } from 'hosted-utils';

describe('[UNIT TEST] Ajax Handler.', () => {
  const INSTANCE_CONTEXT = {
    environmentUrl: 'https://three-ds-authentication.com/',
    assetUrl: 'asset-url',
    apiKey: 'three-ds-apiKey',
    hasExpiryDate: false,
  };

  const INSTANCE_ID = 'instanceId123';

  let instanceContextForInstanceIdSpy: jasmine.Spy;
  let loggerSpy: jasmine.Spy;

  beforeEach(() => {
    instanceContextForInstanceIdSpy = spyOn(instanceContext, 'forInstanceId').and.returnValue(INSTANCE_CONTEXT);
    loggerSpy = spyOn(Logger, 'log').and.stub();
  });

  it('should return no connection to server error', () => {
    const error = AjaxHandler.handleError(undefined, undefined, 0, INSTANCE_ID);

    expect(error).toEqual(HostedError.createNoResponseFromServerError());
  });

  it('should return invalid response error', () => {
    const error = AjaxHandler.handleError(undefined, '<html></html>', 200, INSTANCE_ID);

    expect(error).toEqual(HostedError.createInvalidResponseError());
  });

  it('should log error on invalid response', () => {
    AjaxHandler.handleError(undefined, '<html></html>', 404, INSTANCE_ID);

    expect(loggerSpy).toHaveBeenCalled();
  });

  [
    {
      response: createErrorResponse('7508', 'Invalid card number'),
      fields: [{ field: 'card number', message: 'invalid value' }],
      hasExpiryDate: false,
    },
    {
      response: createErrorResponse('5068', 'Invalid fields', 'card.cvv'),
      fields: [{ field: 'cvv', message: 'invalid value' }],
      hasExpiryDate: false,
    },
    {
      response: createErrorResponse('5068', 'Invalid fields', 'cvv'),
      fields: [{ field: 'cvv', message: 'invalid value' }],
      hasExpiryDate: false,
    },
    {
      response: createErrorResponse('5068', 'Invalid fields', 'card.cardNum'),
      fields: [{ field: 'card number', message: 'invalid value' }],
      hasExpiryDate: false,
    },
    {
      response: createErrorResponse('5068', 'Invalid fields', 'cardNum'),
      fields: [{ field: 'card number', message: 'invalid value' }],
      hasExpiryDate: false,
    },
    {
      response: createErrorResponse('5068', 'Invalid fields', 'cardExpiry'),
      fields: [{ field: 'expiry date', message: 'invalid value' }],
      hasExpiryDate: true,
    },
    {
      response: createErrorResponse('5068', 'Invalid fields', 'card.cardExpiry'),
      fields: [
        { field: 'expiry month', message: 'invalid value' },
        { field: 'expiry year', message: 'invalid value' },
      ],
      hasExpiryDate: false,
    },
    {
      response: createErrorResponse('5068', 'Invalid fields', 'card.cardExpiry.month'),
      fields: [{ field: 'expiry month', message: 'invalid value' }],
      hasExpiryDate: false,
    },
    {
      response: createErrorResponse('5068', 'Invalid fields', 'card.cardExpiry.month'),
      fields: [{ field: 'expiry date', message: 'invalid value' }],
      hasExpiryDate: true,
    },
    {
      response: createErrorResponse('5068', 'Invalid fields', 'card.cardExpiry.year'),
      fields: [{ field: 'expiry year', message: 'invalid value' }],
      hasExpiryDate: false,
    },
    {
      response: createErrorResponse('5068', 'Invalid fields', 'card.cardExpiry.year'),
      fields: [{ field: 'expiry date', message: 'invalid value' }],
      hasExpiryDate: true,
    },
  ].forEach((context) => {
    it(`should return customer vault error (${JSON.stringify(context)})`, () => {
      instanceContextForInstanceIdSpy.and.returnValue({ hasExpiryDate: context.hasExpiryDate });
      const expectedError = HostedError.createTokenizeInvalidFieldsError(context.fields);

      const error = AjaxHandler.handleError(context.response.error, undefined, 400, INSTANCE_ID);

      expect(error).toEqual(expectedError);
    });
  });

  [
    {
      invalidField: 'card.holderName',
      expectedError: HostedError.createInvalidHolderNameError(),
    },
    {
      invalidField: 'billingAddress.country',
      expectedError: HostedError.createInvalidBillingAddressCountryError(),
    },
    {
      invalidField: 'card.billingAddress.country',
      expectedError: HostedError.createInvalidBillingAddressCountryError(),
    },
    {
      invalidField: 'billingAddress.zip',
      expectedError: HostedError.createInvalidBillingAddressZipError(),
    },
    {
      invalidField: 'card.billingAddress.zip',
      expectedError: HostedError.createInvalidBillingAddressZipError(),
    },
    {
      invalidField: 'state',
      expectedError: HostedError.createInvalidBillingAddressStateError(),
    },
    {
      invalidField: 'billingAddress.state',
      expectedError: HostedError.createInvalidBillingAddressStateError(),
    },
    {
      invalidField: 'card.billingAddress.state',
      expectedError: HostedError.createInvalidBillingAddressStateError(),
    },
    {
      invalidField: 'city',
      expectedError: HostedError.createInvalidBillingAddressCityError(),
    },
    {
      invalidField: 'billingAddress.city',
      expectedError: HostedError.createInvalidBillingAddressCityError(),
    },
    {
      invalidField: 'card.billingAddress.city',
      expectedError: HostedError.createInvalidBillingAddressCityError(),
    },
    {
      invalidField: 'street',
      expectedError: HostedError.createInvalidBillingAddressStreetError(),
    },
    {
      invalidField: 'billingAddress.street',
      expectedError: HostedError.createInvalidBillingAddressStreetError(),
    },
    {
      invalidField: 'card.billingAddress.street',
      expectedError: HostedError.createInvalidBillingAddressStreetError(),
    },
    {
      invalidField: 'street2',
      expectedError: HostedError.createInvalidBillingAddressStreet2Error(),
    },
    {
      invalidField: 'billingAddress.street2',
      expectedError: HostedError.createInvalidBillingAddressStreet2Error(),
    },
    {
      invalidField: 'card.billingAddress.street2',
      expectedError: HostedError.createInvalidBillingAddressStreet2Error(),
    },
    {
      invalidField: 'accountId',
      expectedError: HostedError.createAccountConfigurationError(),
    },
  ].forEach((context) => {
    it(`should return customer vault error (${JSON.stringify(context)})`, () => {
      const response = createErrorResponse('5068', 'Invalid fields.', context.invalidField);

      const error = AjaxHandler.handleError(response.error, undefined, 400, INSTANCE_ID);

      expect(error).toEqual(context.expectedError);
    });
  });

  it('should return customer vault error for 3DS v2 fields', () => {
    const expectedError = HostedError.createTokenizeInvalidFieldsError([
      { field: 'threeDS.orderItemDetails', message: 'should be object' },
      { field: 'threeDS.purchasedGiftCardDetails', message: 'should be object' },
    ]);
    const customerVaultError = {
      code: '5068',
      message: 'Invalid fields',
      fieldErrors: [
        { field: 'threeDSecure.orderItemDetails', error: 'should be object' },
        { field: 'threeDSecure.purchasedGiftCardDetails', error: 'should be object' },
      ],
    };

    const error = AjaxHandler.handleError(customerVaultError as any, undefined, 400, INSTANCE_ID);

    expect(error).toEqual(expectedError);
  });

  function createErrorResponse(code: string, message: string, ...fields: string[]): any {
    const response = {
      error: {
        code,
        message,
        fieldErrors: new Array<any>(),
      },
    };
    if (!fields || fields.length === 0) {
      response.error.fieldErrors = undefined;
    } else {
      for (const field of fields) {
        response.error.fieldErrors.push({
          field,
        });
      }
    }
    return response;
  }
});

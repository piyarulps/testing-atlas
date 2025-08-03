import { MiddlewareResults } from '../api-component-util/middleware-results';
import {
  createContainer,
  createProxyListener,
  deleteAll,
  emptyInput,
  enterInputValue,
  getContainerInput,
  matchError,
  removeContainers,
  select,
} from '../api-component-util/test-util';
import { extractRequests, startTracking } from '../api-component-util/middleware-utils';

declare let paysafe: any;

const ERROR_IN_COMMUNICATION = 'Error communicating with server.';
const CVV_ERROR_INVALID_CARD = '903';
const CVV_ERROR_UNPARSABLE_RESPONSE = '904';
const CVV_NOT_ENROLLED_CARD = '556';
const INVALID_CARD_NUMBER = '4111111111111129';
const API_KEY
  = 'aWRfMTAwMzU3NjY1MF9jdXN0b21lclByb2ZpbGU6Qi1xYTItMC01ODE4YzdkYy0wLTMwMmMwMjE0MmE1NWI5MzlhNz'
  + 'Q4MWQ3NDZlZjI1Y2ZmOWRlZDRjY2FhMTJkYzljZTAyMTQxM2M5ZjEwN2FkNDM0NWU3Y2E4NjUyOGQ3M2RkNGUwOWVlM2M4YjRh';

const EXPECTED_ERROR = {
  type: 'error',
  clientInfo: {
    apiKey: API_KEY,
    appName: 'paysafe.js',
  },
  payload: {
    message: 'Error parsing response: <html><body>Parse that</body></html>',
  },
};

describe('[Component Test] Tokenize.', () => {
  let cardNumber: HTMLDivElement;
  let cardNumberInput: HTMLInputElement;
  let cvv: HTMLDivElement;
  let cvvInput: HTMLInputElement;
  let expiryDate: HTMLDivElement;

  const cvvChangeProxy = createProxyListener();
  const cvvValidProxy = createProxyListener();
  const cardNumberInvalidProxy = createProxyListener();
  const cardNumberValidProxy = createProxyListener();

  let instance: any;

  beforeAll((done: DoneFn) => {
    cardNumber = createContainer('paysafe', 'card-number');
    cvv = createContainer('paysafe', 'cvv');
    expiryDate = createContainer('paysafe', 'expiry-date');

    paysafe.fields.setup(API_KEY, (setupInstance: any, error: any): void => {
      expect(setupInstance).not.toBeNull();
      expect(error).toBeNull();

      if (setupInstance) {
        instance = setupInstance;
        cvvInput = getContainerInput(cvv);
        instance.fields.cvv.fieldValueChange(cvvChangeProxy.callback);
        instance.fields.cvv.valid(cvvValidProxy.callback);
        instance.fields.cardNumber.invalid(cardNumberInvalidProxy.callback);
        instance.fields.cardNumber.valid(cardNumberValidProxy.callback);
        instance.fields('cardNumber expiryDate').valid((): void => {
          if (instance.fields.cardNumber.isValid() && instance.fields.expiryDate.isValid()) {
            setTimeout(done, 1);
          }
        });
        cardNumberInput = getContainerInput(cardNumber);
        enterInputValue(cardNumberInput, '4111111111111111');
        const expiryDateInput = getContainerInput(expiryDate);
        enterInputValue(expiryDateInput, '1030');
      } else {
        fail('Unable to obtain instance');
      }
    });
  });

  afterEach((done: DoneFn) => {
    emptyInput(cvvInput, cvvChangeProxy, () =>
      setTimeout(done, 1));
  });

  afterAll(() => {
    removeContainers(cardNumber, cvv, expiryDate);
  });

  it('should result in post form to 3DS ACS url', (done: DoneFn) => {
    cvvValidProxy.listener = (): void => {
      cvvValidProxy.listener = undefined;
      startTracking(() => {
        instance.tokenize(
          { amount: 5, currency: 'USD', accountId: 12345 },
          (
            tokenizationInstance: any,
            tokenizationError: any,
            result: {
              token: string;
              threeDSError: {
                code: string;
                displayMessage: string;
                detailedMessage: string;
              };
            },
          ) => {
            expect(tokenizationError).toBeNull();
            expect(tokenizationInstance).toBe(instance);
            expect(result.token).toEqual('d33tret4t');
            expect(result.threeDSError).toBeUndefined('threeDSError is defined');
            extractRequests((results: MiddlewareResults) => {
              const tokenizeRequest = results.extractByUri('/js/api/v1/tokenize');
              expect(tokenizeRequest.clientInfo.correlationId).toBeDefined('correlation ID is not defined');
              expect(tokenizeRequest.clientInfo.version).toBeDefined('version is not defined');

              const acsServerRequest = results.extractByUri('/acs');
              expect(acsServerRequest.MD).toBeDefined('MD is not defined');
              expect(acsServerRequest.PaReq).toEqual('paReq');
              expect(acsServerRequest.TermUrl).toMatch(
                /^http:\/\/(bs-local.com|localhost):9876\/js\/api\/v1\/three-d-secure\/results\/\d+.\d+.\d+$/,
              );

              const logRequest = results.extractByPayload(
                ['0', 'payload', 'message'],
                'Successful receiving of payment token.',
              )[0];
              expect(logRequest.type).toEqual('conversion');
              expect(logRequest.clientInfo.correlationId).toBeDefined();
              expect(logRequest.clientInfo.version).toBeDefined();
              expect(logRequest.payload.message).toEqual('Successful receiving of payment token.');
              setTimeout(done, 1);
            });
          },
        );
      });
    };

    enterInputValue(cvvInput, '555');
  });

  it('should log error if unparsable response is returned', (done: DoneFn) => {
    cvvValidProxy.listener = (): void => {
      cvvValidProxy.listener = undefined;
      startTracking(() => {
        instance.tokenize((tokenizationInstance: any, tokenizationError: any) => {
          matchError(tokenizationError, '9002', ERROR_IN_COMMUNICATION, ERROR_IN_COMMUNICATION);
          extractRequests((results: MiddlewareResults) => {
            const errorLog = results.extractByPayload(['0', 'type'], 'error')[0];
            expect(errorLog.clientInfo.correlationId).toBeDefined('correlation ID is not defined');
            delete errorLog.clientInfo.correlationId;
            expect(errorLog.clientInfo.version).toBeDefined('version is not defined');
            delete errorLog.clientInfo.version;
            expect(errorLog).toEqual(EXPECTED_ERROR);
            setTimeout(done, 1);
          });
        });
      });
    };

    enterInputValue(cvvInput, CVV_ERROR_UNPARSABLE_RESPONSE);
  });

  it('should notify invalid listener when error for invalid card number is thrown from customer vault', (done: DoneFn) => {
    cvvValidProxy.listener = (): void => {
      cvvValidProxy.listener = undefined;

      cardNumberInvalidProxy.listener = (): void => {
        cardNumberInvalidProxy.listener = undefined;
        setTimeout(done, 1);
      };

      instance.tokenize((tokenizationInstance: any, error: any) => {
        expect(error.code).toEqual('9003');
      });
    };

    enterInputValue(cvvInput, CVV_ERROR_INVALID_CARD);
  });

  it('should update iframe state when invalid card number is thrown from customer vault', (done: DoneFn) => {
    cvvValidProxy.listener = (): void => {
      cvvValidProxy.listener = undefined;

      cardNumberInvalidProxy.listener = (): void => {
        setTimeout(() => {
          cardNumberInvalidProxy.listener = undefined;
          deleteAll(cvvInput);
          enterInputValue(cvvInput, CVV_NOT_ENROLLED_CARD);
          select(cardNumberInput, cardNumberInput.value.length - 2, cardNumberInput.value.length);
          enterInputValue(cardNumberInput, '11');
          setTimeout(() => {
            instance.tokenize((tokenizationInstance: any, error: any, result: any) => {
              expect(error).toBeNull();
              expect(result.token).toBeDefined();
              setTimeout(done, 1);
            });
          }, 20);
        }, 20);
      };

      instance.tokenize((tokenizationInstance: any, error: any) => {
        expect(error.code).toEqual('9003');
      });
    };

    deleteAll(cardNumberInput);
    enterInputValue(cardNumberInput, INVALID_CARD_NUMBER);
    enterInputValue(cvvInput, CVV_ERROR_INVALID_CARD);
  });

  it('should include the same invocationId in tokenize, authenticate and acsServer requests', (done: DoneFn) => {
    cvvValidProxy.listener = (): void => {
      cvvValidProxy.listener = undefined;
      startTracking(() => {
        instance.tokenize({ amount: 5, currency: 'USD', accountId: 12345 }, () => {
          extractRequests((results: MiddlewareResults) => {
            const tokenizeRequest = results.extractByUri('/js/api/v1/tokenize');
            expect(tokenizeRequest.clientInfo.invocationId).toBeDefined('invocation ID is not defined');
            const { invocationId } = tokenizeRequest.clientInfo;
            const acsServerRequest = results.extractByUri('/acs');
            expect(acsServerRequest.MD).toContain(`invocationId=${invocationId}`);
            const authenticationRequest = results.extractByUri(
              '/js/api/v1/three-d-secure/authentications/enrollmentId',
            );
            expect(authenticationRequest.clientInfo.invocationId).toEqual(invocationId);
            setTimeout(done, 1);
          });
        });
      });
    };

    enterInputValue(cvvInput, '555');
  });

  it('should include the same invocationId in tokenize, authenticate and acsServer requests', (done: DoneFn) => {
    const options = {
      threeDS: {
        amount: 5,
        currency: 'USD',
        accountId: 12345,
      },
      vault: {
        holderName: 'John Smith',
        billingAddress: {
          country: 'CA',
          zip: 'M5H',
          state: 'ON',
          city: 'Smiths Falls',
          street: 'Aberdeen Ave',
          street2: 'No. 96',
        },
      },
    };
    const expectedThreeDSecure = {
      amount: options.threeDS.amount,
      currency: options.threeDS.currency,
      accountId: options.threeDS.accountId,
      merchantUrl: `${window.location.origin}/context.html`,
    };
    const expectedCard = {
      cardNum: '4111111111111111',
      cardExpiry: {
        month: '10',
        year: '2030',
      },
      cvv: '555',
      holderName: options.vault.holderName,
    };
    cvvValidProxy.listener = (): void => {
      cvvValidProxy.listener = undefined;
      startTracking(() => {
        instance.tokenize(options, () => {
          extractRequests((results: MiddlewareResults) => {
            const tokenizeRequest = results.extractByUri('/js/api/v1/tokenize');
            expect(tokenizeRequest.threeDSecure).toEqual(expectedThreeDSecure);
            expect(tokenizeRequest.card).toEqual(expectedCard);
            expect(tokenizeRequest.billingAddress).toEqual(options.vault.billingAddress);
            const authenticationRequest = results.extractByUri(
              '/js/api/v1/three-d-secure/authentications/enrollmentId',
            );
            expect(authenticationRequest.card).toEqual(expectedCard);
            expect(authenticationRequest.billingAddress).toEqual(options.vault.billingAddress);
            setTimeout(done, 1);
          });
        });
      });
    };

    enterInputValue(cvvInput, '555');
  });

  it('should update input class when invalid card number is thrown from customer vault', (done: DoneFn) => {
    cvvValidProxy.listener = (): void => {
      cvvValidProxy.listener = undefined;

      instance.tokenize((tokenizationInstance: any, error: any) => {
        expect(error.code).toEqual('9003');
        setTimeout(() => {
          expect(cardNumberInput.getAttribute('class')).toBe('invalid');
          done();
        }, 20);
      });
    };

    deleteAll(cardNumberInput);
    enterInputValue(cardNumberInput, INVALID_CARD_NUMBER);
    enterInputValue(cvvInput, CVV_ERROR_INVALID_CARD);
  });
});

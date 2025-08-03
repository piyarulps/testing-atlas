import { createError, matchError } from 'api-test/api-test-util';

declare let paysafe: any;

export function showButtonsDescribe(): void {
  describe('Paysafe Request showButtons', () => {
    const APPLEPAY_PAYMENT_METHOD = 'APPLEPAY';
    const BUTTON_ID = 'apple-pay-container';
    const BUTTON = document.createElement('BUTTON');
    BUTTON.id = BUTTON_ID;
    document.body.appendChild(BUTTON);

    const DEFAULT_BUTTON = document.createElement('DEFAULT_BUTTON');
    const DEFAULT_BUTTON_ID = 'x-paysafe-apple-pay-button';
    DEFAULT_BUTTON.id = DEFAULT_BUTTON_ID;
    document.body.appendChild(DEFAULT_BUTTON);

    const APPLEPAY_BUTTON_OPTIONS = {
      paymentMethod: APPLEPAY_PAYMENT_METHOD,
      selector: BUTTON_ID,
      color: 'black',
      type: 'pay',
      supportedNetworks: ['VISA', 'MASTERCARD', 'AMEX', 'DISCOVER'],
    };
    let applePayOptions: any;
    let buttonOptions: any;

    beforeAll(() => {
      paysafe.request.onTokenization((): void => { /* empty function */ });
    });

    beforeEach(() => {
      applePayOptions = JSON.parse(JSON.stringify(APPLEPAY_BUTTON_OPTIONS));
      buttonOptions = [applePayOptions];
      (window as any).ApplePaySession = {
        canMakePaymentsWithActiveCard: (): Promise<boolean> =>
          Promise.resolve(true),
      };
    });

    afterAll(() => {
      delete (window as any).ApplePaySession;
    });

    it('should pass with required valid options', (done: DoneFn) => {
      try {
        paysafe.request.showButtons(buttonOptions, (displayedPaymentMethods: string[], error: any) => {
          expect(displayedPaymentMethods).toEqual([APPLEPAY_PAYMENT_METHOD]);
          expect(error).toBeNull();
          done();
        });
      } catch (error) {
        fail(`Error was thrown: ${JSON.stringify(error)}`);
      }
    });

    it('should pass with missing options', (done: DoneFn) => {
      try {
        paysafe.request.showButtons((displayedPaymentMethods: string[], error: any) => {
          expect(displayedPaymentMethods).toEqual([APPLEPAY_PAYMENT_METHOD]);
          expect(error).toBeNull();
          done();
        });
      } catch (error) {
        fail(`Error was thrown: ${JSON.stringify(error)}`);
      }
    });

    it('should pass with default color and type', (done: DoneFn) => {
      try {
        applePayOptions.color = undefined;
        applePayOptions.type = undefined;
        paysafe.request.showButtons(buttonOptions, (displayedPaymentMethods: string[], error: any) => {
          expect(displayedPaymentMethods).toEqual([APPLEPAY_PAYMENT_METHOD]);
          expect(error).toBeNull();
          done();
        });
      } catch (error) {
        fail(`Error was thrown: ${JSON.stringify(error)}`);
      }
    });

    it('should throw exception if callback is missing', () => {
      try {
        paysafe.request.showButtons(buttonOptions);
        fail('Expected exception to be thrown');
      } catch (error) {
        matchError(error, createError('9004', 'Callback should be function.'));
      }
    });

    it('should pass with default supportedNetworks', (done: DoneFn) => {
      try {
        applePayOptions.supportedNetworks = undefined;
        paysafe.request.showButtons(buttonOptions, (displayedPaymentMethods: string[], error: any) => {
          expect(displayedPaymentMethods).toEqual([APPLEPAY_PAYMENT_METHOD]);
          expect(error).toBeNull();
          done();
        });
      } catch (error) {
        fail(`Error was thrown: ${JSON.stringify(error)}`);
      }
    });

    describe('should invoke the error callback when', () => {
      for (const invalidValue of ['BLABLA', null, 12, {}, true, false]) {
        it(`options object is: ${invalidValue}`, (done: DoneFn) => {
          paysafe.request.showButtons(invalidValue, (displayedPaymentMethods: string[], error: any) => {
            expect(displayedPaymentMethods).toBeNull();
            matchError(error, createError('9015', 'Invalid options argument.'));
            done();
          });
        });
      }

      it('options object is empty array', (done: DoneFn) => {
        paysafe.request.showButtons([], (displayedPaymentMethods: string[], error: any) => {
          expect(displayedPaymentMethods).toBeNull();
          matchError(
            error,
            createError('9088', 'Unable to show buttons. Requested: [] but Supported: [APPLEPAY]'),
          );
          done();
        });
      });

      ['BLABLA', null, undefined, 12, {}, true, false].forEach((invalidValue) => {
        it(`paymentMethod is ${invalidValue}`, (done: DoneFn) => {
          applePayOptions.paymentMethod = invalidValue;
          paysafe.request.showButtons(buttonOptions, (displayedPaymentMethods: string[], error: any) => {
            expect(displayedPaymentMethods).toBeNull();
            matchError(error, createError('9065', `Invalid payment method: ${invalidValue}.`));
            done();
          });
        });
      });

      [null, undefined, 12, {}, true, false].forEach((invalidValue) => {
        it(`containerId is ${invalidValue}`, (done: DoneFn) => {
          applePayOptions.selector = invalidValue;
          paysafe.request.showButtons(buttonOptions, (displayedPaymentMethods: string[], error: any) => {
            expect(displayedPaymentMethods).toBeNull();
            matchError(error, createError('9087', 'Invalid html element id parameter.'));
            done();
          });
        });
      });

      [12, {}, true, false, 'blue', 'gray'].forEach((invalidValue) => {
        it(`color is ${invalidValue}`, (done: DoneFn) => {
          applePayOptions.color = invalidValue;
          paysafe.request.showButtons(buttonOptions, (displayedPaymentMethods: string[], error: any) => {
            expect(displayedPaymentMethods).toBeNull();
            matchError(error, createError('9063', 'Invalid buttonColor parameter.'));
            done();
          });
        });
      });

      [12, {}, true, false, 'bribe :)', 'something else'].forEach((invalidValue) => {
        it(`type is ${invalidValue}`, (done: DoneFn) => {
          applePayOptions.color = invalidValue;
          paysafe.request.showButtons(buttonOptions, (displayedPaymentMethods: string[], error: any) => {
            expect(displayedPaymentMethods).toBeNull();
            matchError(error, createError('9063', 'Invalid buttonColor parameter.'));
            done();
          });
        });
      });

      it('unexpected error occurs', (done: DoneFn) => {
        (window as any).ApplePaySession = {
          canMakePaymentsWithActiveCard: (): void => {
            throw new Error("Uncaught TypeError: Cannot read property 'message' of undefined");
          },
        };
        paysafe.request.showButtons(buttonOptions, (displayedPaymentMethods: string[], error: any) => {
          expect(displayedPaymentMethods).toBeNull('Displayed methods should be null');
          matchError(error, createError('9014', 'Unhandled error occurred.'));
          done();
        });
      });

      [
        ['master card'],
        [12],
        [undefined],
        [null],
        [
          (): void => {
            'emtpy';
          },
        ],
        [{}],
      ].forEach((supportedNetworks) => {
        it(`supportedNetworks is ${supportedNetworks}`, (done: DoneFn) => {
          applePayOptions.supportedNetworks = supportedNetworks;
          paysafe.request.showButtons(buttonOptions, (displayedPaymentMethods: string[], error: any) => {
            expect(displayedPaymentMethods).toBeNull();
            const message = 'Invalid fields: supportedNetworks.';
            matchError(
              error,
              createError('9003', message, message, [
                {
                  field: 'supportedNetworks',
                  message:
                    "doesn't match any of the predefined values "
                    + `(possible: amex, discover, mastercard, visa; actual: ${supportedNetworks})`,
                },
              ]),
            );
            done();
          });
        });
      });

      [
        123,
        'visa',
        (): void => { /* empty function */ },
        {},
        [],
      ].forEach((supportedNetworks) => {
        it(`supportedNetworks is invald array ${supportedNetworks}`, (done: DoneFn) => {
          applePayOptions.supportedNetworks = supportedNetworks;
          paysafe.request.showButtons(buttonOptions, (displayedPaymentMethods: string[], error: any) => {
            expect(displayedPaymentMethods).toBeNull();
            const message = 'Invalid fields: supportedNetworks.';
            matchError(
              error,
              createError('9003', message, message, [
                {
                  field: 'supportedNetworks',
                  message: 'should be a valid array of strings with length between 1 and 4',
                },
              ]),
            );
            done();
          });
        });
      });
    });
  });
}

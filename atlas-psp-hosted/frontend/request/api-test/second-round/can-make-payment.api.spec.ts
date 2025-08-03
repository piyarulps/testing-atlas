import { createError, matchError } from 'api-test/api-test-util';

declare let paysafe: any;

export function canMakePaymentDescribe(): void {
  describe('CanMakePayment function', () => {
    afterEach(() => {
      delete (window as any).ApplePaySession;
    });

    for (const callback of [[], undefined, 'text', 123, {}, null]) {
      it(`should throw error for invalid callback - ${callback}`, (done: DoneFn) => {
        try {
          paysafe.request.canMakePayment(callback);
        } catch (error) {
          matchError(error, createError('9004', 'Callback should be function.'));
          expect(error.correlationId.length).toBe(36);
          done();
        }
      });
    }

    it('should invoke callback with available payment method', (done: DoneFn) => {
      (window as any).ApplePaySession = {
        canMakePaymentsWithActiveCard: (): Promise<boolean> =>
          Promise.resolve(true),
      };
      paysafe.request.canMakePayment((paymentMethods: any, error: any) => {
        expect(paymentMethods).toEqual(['APPLEPAY']);
        expect(error).toBeNull('Error should be null');
        done();
      });
    });

    it('should invoke callback with unhandled hosted error', (done: DoneFn) => {
      (window as any).ApplePaySession = {
        canMakePaymentsWithActiveCard: (): void => {
          throw new Error("Uncaught TypeError: Cannot read property 'message' of undefined");
        },
      };
      paysafe.request.canMakePayment((paymentMethods: any, error: any) => {
        expect(paymentMethods).toBeNull('Payment methods should be null');
        matchError(error, createError('9014', 'Unhandled error occurred.'));
        done();
      });
    });
  });
}

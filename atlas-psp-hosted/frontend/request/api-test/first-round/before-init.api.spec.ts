import { createError, matchError } from 'api-test/api-test-util';

declare let paysafe: any;

export function beforeInitDescribe(): void {
  describe('Paysafe Request', () => {
    const callback = (): void =>
      fail('Shouldn\'t have invoked the callback.');

    it('showButtons should throw error if init has not been invoked', () => {
      try {
        paysafe.request.showButtons(callback);
        fail('Should have thrown error.');
      } catch (error) {
        matchError(error, createError('9067', 'Paysafe Request not initialized.'));
      }
    });

    it('CanMakePayment should throw error if init has not been invoked', () => {
      try {
        paysafe.request.canMakePayment(callback);
        fail('Should have thrown error.');
      } catch (error) {
        matchError(error, createError('9067', 'Paysafe Request not initialized.'));
      }
    });

    it('updateOptions should throw error if init has not been invoked', () => {
      try {
        paysafe.request.updateOptions({
          amount: 1232,
          currency: 'USD',
          country: 'US',
        });
        fail('Should have thrown error.');
      } catch (error) {
        matchError(error, createError('9067', 'Paysafe Request not initialized.'));
      }
    });
  });
}

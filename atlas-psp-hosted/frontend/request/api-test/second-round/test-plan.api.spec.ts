import { canMakePaymentDescribe } from './can-make-payment.api.spec';
import { initDescribe } from './init-required-options.api.spec';
import { showButtonsDescribe } from './show-buttons.api.spec';
import { updateOptionsDescribe } from './update.api.spec';

describe('', () => {
  initDescribe();
  updateOptionsDescribe();
  canMakePaymentDescribe();
  showButtonsDescribe();
});

import { beforeInitDescribe } from './before-init.api.spec';
import { initAllOptionsDescribe } from './init-all-options.api.spec';
import { initValidationsDescribe } from './init-validations.api.spec';
import { updateAllOptionsDescribe } from './update-all-options.api.spec';

describe('', () => {
  beforeInitDescribe();
  initValidationsDescribe();
  initAllOptionsDescribe();
  updateAllOptionsDescribe();
});

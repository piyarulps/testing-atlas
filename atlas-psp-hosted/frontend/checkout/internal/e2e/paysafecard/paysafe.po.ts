import { ElementFinder } from 'protractor';
import { getElementById } from '../e2e-util';

export class PaysafecardPage {
  getPaysafecardText = async (): Promise<ElementFinder> =>
    getElementById('apm-paysafecard-text');
}

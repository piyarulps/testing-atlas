import { ElementFinder } from 'protractor';
import { getElementById } from '../e2e-util';

export class InteracPage {
  getInteracText = async (): Promise<ElementFinder> =>
    getElementById('apm-interac-text');
}

import { CardValidation, CardValidationPatterns } from 'component-lib/card-validation-patterns';

declare let paysafe: any;

const MOCK_PATTERNS: CardValidationPatterns = paysafe.cardValidationPatterns;

describe('Card brand patterns', () => {
  const allBins: any = {
    VISA: [],
    MASTERCARD: [],
    AMERICAN_EXPRESS: [],
    DINERS_CLUB: [],
    DISCOVER: [],
    JCB: [],
    UNIONPAY: [],
  };

  const maestroBins: string[] = [];
  const discoverBins = getDiscoveryBins();

  beforeEach(() => {
    CardValidation.setPatterns(MOCK_PATTERNS);
    fillCardNums(maestroBins, 500, 509);
    fillCardNums(maestroBins, 560, 699);
  });

  /* eslint-disable no-loop-func */
  for (const brand in createAllCardBins()) {
    const brandBins: Array<string> = allBins[brand];
    for (const bin of brandBins) {
      it(`should resolve ${brand} cards with valid PAN: (${bin})`, (done: DoneFn) => {
        expect(CardValidation.getCardBrandNameByCardNumber(bin)).toBe(MOCK_PATTERNS[brand].name);
        done();
      });
    }
  }

  for (const bin in maestroBins) {
    it(`should resolve MAESTRO and DISCOVERY cards with valid PAN: (${bin})`, (done: DoneFn) => {
      if (discoverBins.indexOf(bin.substring(0, 6)) > 0) {
        expect(['DISCOVER', 'JCB', 'UNIONPAY', 'DINERS_CLUB']).toContain(
          CardValidation.getCardBrandNameByCardNumber(bin),
        );
        done();
      } else {
        expect(CardValidation.getCardBrandNameByCardNumber(bin)).toBe('MAESTRO');
        done();
      }
    });
  }
  /* eslint-enable no-loop-func */

  function createAllCardBins(): any {
    // Valid ranges for July 2019
    fillCardNums(allBins.VISA, 40, 49);
    fillCardNums(allBins.MASTERCARD, 22210, 27209);
    fillCardNums(allBins.MASTERCARD, 510, 559);
    fillCardNums(allBins.AMERICAN_EXPRESS, 340, 349);
    fillCardNums(allBins.AMERICAN_EXPRESS, 370, 379);
    fillCardNums(allBins.DINERS_CLUB, 30000, 30509);
    fillCardNums(allBins.DINERS_CLUB, 30950, 30959);
    fillCardNums(allBins.DINERS_CLUB, 360, 369);
    fillCardNums(allBins.DINERS_CLUB, 380, 399);
    fillCardNums(allBins.DISCOVER, 6011000, 6011039);
    fillCardNums(allBins.DISCOVER, 6011050, 6011099);
    fillCardNums(allBins.DISCOVER, 601120, 601149);
    fillCardNums(allBins.DISCOVER, 6011740, 6011749);
    fillCardNums(allBins.DISCOVER, 6011770, 6011779);
    fillCardNums(allBins.DISCOVER, 6011860, 6011999);
    fillCardNums(allBins.DISCOVER, 64400, 65059);
    fillCardNums(allBins.DISCOVER, 6506010, 6506099);
    fillCardNums(allBins.DISCOVER, 650611, 659999);
    fillCardNums(allBins.JCB, 30880, 30949);
    fillCardNums(allBins.JCB, 30960, 31029);
    fillCardNums(allBins.JCB, 31120, 31209);
    fillCardNums(allBins.JCB, 31580, 31599);
    fillCardNums(allBins.UNIONPAY, 622126, 622925);
    fillCardNums(allBins.UNIONPAY, 6240, 6269);
    fillCardNums(allBins.UNIONPAY, 62820, 62889);
    fillCardNums(allBins.UNIONPAY, 81000, 81719);

    return allBins;
  }

  function getDiscoveryBins(): string[] {
    const discBins: string[] = [];
    fillCardNums(discBins, 601100, 601103, 6);
    fillCardNums(discBins, 601105, 601109, 6);
    fillCardNums(discBins, 601120, 601149, 6);
    fillCardNums(discBins, 601174, 601174, 6);
    fillCardNums(discBins, 601177, 601177, 6);
    fillCardNums(discBins, 601186, 601199, 6);
    fillCardNums(discBins, 622126, 622925, 6);
    fillCardNums(discBins, 624000, 626999, 6);
    fillCardNums(discBins, 628200, 628899, 6);
    fillCardNums(discBins, 644000, 650599, 6);
    fillCardNums(discBins, 650601, 650609, 6);
    fillCardNums(discBins, 650611, 659999, 6);
    return discBins;
  }

  function fillCardNums(cardBins: string[], start: number, end: number, size?: number): void {
    for (let bin = start; bin < end; bin++) {
      const rest = `${Math.floor(Math.random() * 99999999999999999)}`;
      cardBins.push((bin + rest).slice(0, size || 16));
    }
  }
});

declare let paysafe: any;

const DEFAULT_DECIMAL_PLACES: { [currency: string]: number } = {
  BHD: 3,
  BYR: 0,
  JPY: 0,
  JOD: 3,
  KRW: 0,
  KWD: 3,
  LYD: 3,
  OMR: 3,
  PYG: 0,
  TND: 3,
  VND: 0,
};

const DEFAULT_DECIMAL_PLACE = 2;

const LOCALIZED_THOUSAND_SEPARATORS: { [locale: string]: string } = {
  en_US: ',',
  fr_CA: ' ',
};

const LOCALIZED_DECIMAL_POINTS: { [locale: string]: string } = {
  en_US: '.',
  fr_CA: ',',
};

const DEFAULT_DECIMAL_POINT = '.';

export class AmountFormatter {
  public static getDecimalPlaces(currency: string): number {
    if (
      typeof paysafe !== 'undefined'
      && paysafe.decimalPlaces
      && typeof paysafe.decimalPlaces[currency] === 'number'
    ) {
      return paysafe.decimalPlaces[currency];
    }
    if (typeof DEFAULT_DECIMAL_PLACES[currency] === 'number') {
      return DEFAULT_DECIMAL_PLACES[currency];
    }
    return DEFAULT_DECIMAL_PLACE;
  }

  public static formatAmount(amount: number, decimalPlaces: number, locale?: string): string {
    if (decimalPlaces === 0) {
      return locale ? AmountFormatter.formatToLocaleString(amount, locale) : amount.toString();
    }

    const divider = 10 ** decimalPlaces;
    const minorPart = amount % divider;
    const majorPart = (amount - minorPart) / divider;
    let displayAmount: string;
    if (locale) {
      const localizedMajorPart = AmountFormatter.formatToLocaleString(majorPart, locale);
      displayAmount = localizedMajorPart + AmountFormatter.decimalPoint(locale);
    } else {
      displayAmount = majorPart + AmountFormatter.decimalPoint();
    }
    for (let i = divider.toString().length - minorPart.toString().length - 1; i > 0; --i) {
      displayAmount += '0';
    }
    return displayAmount + minorPart;
  }

  private static formatToLocaleString(amount: number, locale: string): string {
    const regExp = /\B(?=(\d{3})+(?!\d))/g;

    return amount.toString(10).replace(regExp, AmountFormatter.thousandsSeparator(locale));
  }

  private static thousandsSeparator(locale: string): string {
    return LOCALIZED_THOUSAND_SEPARATORS[locale];
  }

  private static decimalPoint(locale?: string): string {
    return LOCALIZED_DECIMAL_POINTS[locale] || DEFAULT_DECIMAL_POINT;
  }
}

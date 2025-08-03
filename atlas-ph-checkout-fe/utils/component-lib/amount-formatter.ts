declare var atlas: any;

const DEFAULT_DECIMAL_PLACES: {[currency: string]: number} = {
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
  VND: 0
};

const DEFAULT_DECIMAL_PLACE = 2;

export namespace AmountFormatter {

  export function getDecimalPlaces(currency: string): number {
    if (typeof atlas !== "undefined" && atlas.decimalPlaces &&
        typeof atlas.decimalPlaces[currency] === "number") {
      return atlas.decimalPlaces[currency];
    } else if (typeof DEFAULT_DECIMAL_PLACES[currency] === "number") {
      return DEFAULT_DECIMAL_PLACES[currency];
    }
    return DEFAULT_DECIMAL_PLACE;
  }

  export function formatAmount(amount: number, decimalPlaces: number): string {
    let divider = Math.pow(10, decimalPlaces);
    let minorPart = amount % divider;
    let majorPart = (amount - minorPart) / divider;
    let displayAmount = majorPart + ".";
    for (let i = divider.toString().length - minorPart.toString().length - 1; i > 0; --i) {
      displayAmount += "0";
    }
    return displayAmount + minorPart;
  }
}

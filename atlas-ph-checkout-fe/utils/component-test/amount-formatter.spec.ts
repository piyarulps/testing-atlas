import { AmountFormatter } from "../component-lib/amount-formatter";

describe("Amount formatter", () => {

  beforeEach(() => {
    (<any>window).atlas = {
      decimalPlaces: {
        MRO: 1,
        OMR: 3
      }
    };
  });

  for (let context of [{amount: 100,  currency: "USD", expectedAmount: "1.00" },
                       {amount: 1,    currency: "USD", expectedAmount: "0.01" },
                       {amount: 10,   currency: "CAD", expectedAmount: "0.10" },
                       {amount: 1,    currency: "MRO", expectedAmount: "0.1"  },
                       {amount: 101,  currency: "MRO", expectedAmount: "10.1" },
                       {amount: 1,    currency: "OMR", expectedAmount: "0.001"},
                       {amount: 1001, currency: "OMR", expectedAmount: "1.001"},
                       {amount: 10,   currency: "OMR", expectedAmount: "0.010"}]) {
    it(`should format amount of ${context.expectedAmount} for ${context.amount} ${context.currency}`, () => {
      let decimalPlace = AmountFormatter.getDecimalPlaces(context.currency);
      let formattedAmount = AmountFormatter.formatAmount(context.amount, decimalPlace);
      expect(formattedAmount).toEqual(context.expectedAmount);
    });
  }

  it("should use default decimal places when atlas variable is undefined", () => {
    (<any>window).atlas = undefined;
    let decimalPlace = AmountFormatter.getDecimalPlaces("OMR");
    let formattedAmount = AmountFormatter.formatAmount(10, decimalPlace);
    expect(formattedAmount).toEqual("0.010");
  });
});

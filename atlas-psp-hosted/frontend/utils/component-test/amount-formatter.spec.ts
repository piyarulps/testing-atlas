import { AmountFormatter } from 'component-lib/amount-formatter';

describe('Amount formatter', () => {
  beforeEach(() => {
    (window as any).paysafe = {
      decimalPlaces: {
        MRO: 1,
        OMR: 3,
        YPY: 0,
      },
    };
  });

  for (const context of [
    { amount: 100, currency: 'USD', expectedAmount: '1.00' },
    { amount: 1, currency: 'USD', expectedAmount: '0.01' },
    { amount: 100000, currency: 'USD', expectedAmount: '1000.00' },
    { amount: 10, currency: 'CAD', expectedAmount: '0.10' },
    { amount: 1, currency: 'MRO', expectedAmount: '0.1' },
    { amount: 101, currency: 'MRO', expectedAmount: '10.1' },
    { amount: 1, currency: 'OMR', expectedAmount: '0.001' },
    { amount: 1001, currency: 'OMR', expectedAmount: '1.001' },
    { amount: 10, currency: 'OMR', expectedAmount: '0.010' },
    { amount: 1000000, currency: 'OMR', expectedAmount: '1000.000' },
    { amount: 1, currency: 'YPY', expectedAmount: '1' },
    { amount: 10, currency: 'YPY', expectedAmount: '10' },
    { amount: 100, currency: 'YPY', expectedAmount: '100' },
    { amount: 1000, currency: 'YPY', expectedAmount: '1000' },
  ]) {
    it(`should format amount of ${context.expectedAmount} for ${context.amount} ${context.currency}`, () => {
      const decimalPlace = AmountFormatter.getDecimalPlaces(context.currency);
      const formattedAmount = AmountFormatter.formatAmount(context.amount, decimalPlace);
      expect(formattedAmount).toEqual(context.expectedAmount);
    });
  }

  it('should use default decimal places when paysafe variable is undefined', () => {
    (window as any).paysafe = undefined;
    const decimalPlace = AmountFormatter.getDecimalPlaces('OMR');
    const formattedAmount = AmountFormatter.formatAmount(10, decimalPlace);
    expect(formattedAmount).toEqual('0.010');
  });

  for (const context of [
    {
      amount: 100, currency: 'USD', locale: 'en_US', expectedAmount: '1.00',
    },
    {
      amount: 1, currency: 'USD', locale: 'en_US', expectedAmount: '0.01',
    },
    {
      amount: 1000, currency: 'USD', locale: 'en_US', expectedAmount: '10.00',
    },
    {
      amount: 10000, currency: 'USD', locale: 'en_US', expectedAmount: '100.00',
    },
    {
      amount: 1000025, currency: 'USD', locale: 'en_US', expectedAmount: '10,000.25',
    },
    {
      amount: 12345678901, currency: 'USD', locale: 'en_US', expectedAmount: '123,456,789.01',
    },
    {
      amount: 10, currency: 'CAD', locale: 'en_US', expectedAmount: '0.10',
    },
    {
      amount: 12345678901, currency: 'CAD', locale: 'en_US', expectedAmount: '123,456,789.01',
    },
    {
      amount: 1, currency: 'MRO', locale: 'en_US', expectedAmount: '0.1',
    },
    {
      amount: 101, currency: 'MRO', locale: 'en_US', expectedAmount: '10.1',
    },
    {
      amount: 12345678901, currency: 'MRO', locale: 'en_US', expectedAmount: '1,234,567,890.1',
    },
    {
      amount: 1, currency: 'OMR', locale: 'en_US', expectedAmount: '0.001',
    },
    {
      amount: 1001, currency: 'OMR', locale: 'en_US', expectedAmount: '1.001',
    },
    {
      amount: 10, currency: 'OMR', locale: 'en_US', expectedAmount: '0.010',
    },
    {
      amount: 12345678901, currency: 'OMR', locale: 'en_US', expectedAmount: '12,345,678.901',
    },
    {
      amount: 1, currency: 'YPY', locale: 'en_US', expectedAmount: '1',
    },
    {
      amount: 10, currency: 'YPY', locale: 'en_US', expectedAmount: '10',
    },
    {
      amount: 100, currency: 'YPY', locale: 'en_US', expectedAmount: '100',
    },
    {
      amount: 1000, currency: 'YPY', locale: 'en_US', expectedAmount: '1,000',
    },
    {
      amount: 12345678901, currency: 'YPY', locale: 'en_US', expectedAmount: '12,345,678,901',
    },

    {
      amount: 100, currency: 'USD', locale: 'fr_CA', expectedAmount: '1,00',
    },
    {
      amount: 1, currency: 'USD', locale: 'fr_CA', expectedAmount: '0,01',
    },
    {
      amount: 1000, currency: 'USD', locale: 'fr_CA', expectedAmount: '10,00',
    },
    {
      amount: 10000, currency: 'USD', locale: 'fr_CA', expectedAmount: '100,00',
    },
    {
      amount: 1000025, currency: 'USD', locale: 'fr_CA', expectedAmount: '10 000,25',
    },
    {
      amount: 12345678901, currency: 'USD', locale: 'fr_CA', expectedAmount: '123 456 789,01',
    },
    {
      amount: 10, currency: 'CAD', locale: 'fr_CA', expectedAmount: '0,10',
    },
    {
      amount: 12345678901, currency: 'CAD', locale: 'fr_CA', expectedAmount: '123 456 789,01',
    },
    {
      amount: 1, currency: 'MRO', locale: 'fr_CA', expectedAmount: '0,1',
    },
    {
      amount: 101, currency: 'MRO', locale: 'fr_CA', expectedAmount: '10,1',
    },
    {
      amount: 12345678901, currency: 'MRO', locale: 'fr_CA', expectedAmount: '1 234 567 890,1',
    },
    {
      amount: 1, currency: 'OMR', locale: 'fr_CA', expectedAmount: '0,001',
    },
    {
      amount: 1001, currency: 'OMR', locale: 'fr_CA', expectedAmount: '1,001',
    },
    {
      amount: 10, currency: 'OMR', locale: 'fr_CA', expectedAmount: '0,010',
    },
    {
      amount: 12345678901, currency: 'OMR', locale: 'fr_CA', expectedAmount: '12 345 678,901',
    },
    {
      amount: 1, currency: 'YPY', locale: 'fr_CA', expectedAmount: '1',
    },
    {
      amount: 10, currency: 'YPY', locale: 'fr_CA', expectedAmount: '10',
    },
    {
      amount: 100, currency: 'YPY', locale: 'fr_CA', expectedAmount: '100',
    },
    {
      amount: 1000, currency: 'YPY', locale: 'fr_CA', expectedAmount: '1 000',
    },
    {
      amount: 12345678901, currency: 'YPY', locale: 'fr_CA', expectedAmount: '12 345 678 901',
    },
  ]) {
    it(`should format ${context.expectedAmount} with ${context.amount} ${context.currency} ${context.locale}`, () => {
      const decimalPlace = AmountFormatter.getDecimalPlaces(context.currency);
      const formattedAmount = AmountFormatter
        .formatAmount(context.amount, decimalPlace, context.locale);
      expect(formattedAmount).toEqual(context.expectedAmount);
    });
  }
});

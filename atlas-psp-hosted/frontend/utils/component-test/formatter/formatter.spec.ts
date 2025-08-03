import { FormatterFactory } from 'component-lib/formatters/formatter';

describe('Formatter', () => {
  const FORMATTER_CARD_EMPTY = FormatterFactory.newCardNumber('');
  const FORMATTER_CARD_DASH = FormatterFactory.newCardNumber('-');
  const FORMATTER_CARD_SPACE = FormatterFactory.newCardNumber(' ');
  const FORMATTER_DATE = FormatterFactory.newExpiryDate();
  const FORMATTER_MONTH = FormatterFactory.newExpiryMonth();
  const FORMATTER_GENERAL = FormatterFactory.newGeneral();

  for (const field of [
    { formatter: FORMATTER_CARD_EMPTY, value: '1122', expected: '122' },
    { formatter: FORMATTER_GENERAL, value: '1122', expected: '122' },
    { formatter: FORMATTER_DATE, value: '11 / 22', expected: '1 / 22' },
    { formatter: FORMATTER_MONTH, value: '12', expected: '02' },
    { formatter: FORMATTER_GENERAL, value: '12', expected: '2' },
  ]) {
    it('should delete a single digit from input field using delete key', () => {
      const cursorIdx = 0;
      const result = field.formatter.del(field.value, cursorIdx, cursorIdx);
      expect(result.value).toEqual(field.expected);
      expect(result.offset).toEqual(0);
    });
  }

  for (const field of [
    { formatter: FORMATTER_CARD_EMPTY, value: '1122', expected: '112' },
    { formatter: FORMATTER_GENERAL, value: '1122', expected: '112' },
    { formatter: FORMATTER_DATE, value: '11 / 22', expected: '11 / 2' },
    { formatter: FORMATTER_MONTH, value: '12', expected: '1' },
    { formatter: FORMATTER_GENERAL, value: '12', expected: '1' },
  ]) {
    it('should delete a single digit from input field using backspace key', () => {
      const cursorIdx = field.value.length;
      const result = field.formatter.backspace(field.value, cursorIdx, cursorIdx);
      expect(result.value).toEqual(field.expected);
      expect(result.offset).toEqual(-1);
    });
  }

  for (const field of [
    {
      formatter: FORMATTER_CARD_DASH,
      value: '1111-2222',
      expected: '2222',
      end: 4,
    },
    {
      formatter: FORMATTER_GENERAL,
      value: '1122',
      expected: '22',
      end: 2,
    },
    {
      formatter: FORMATTER_DATE,
      value: '11 / 22',
      expected: ' / 22',
      end: 2,
    },
    {
      formatter: FORMATTER_MONTH,
      value: '12',
      expected: '',
      end: 2,
    },
    {
      formatter: FORMATTER_GENERAL,
      value: '12',
      expected: '',
      end: 2,
    },
  ]) {
    it('should delete a multiple digits from input field', () => {
      const begin = 0;
      const deleteResult = field.formatter.del(field.value, begin, field.end);
      expect(deleteResult.value).toEqual(field.expected);
      expect(deleteResult.offset).toEqual(0);
      const backspaceResult = field.formatter.backspace(field.value, begin, field.end);
      expect(backspaceResult.value).toEqual(field.expected);
      expect(backspaceResult.offset).toEqual(0);
    });
  }

  const SINGLE_DIGIT_TEST_DATA = [
    {
      formatter: FORMATTER_CARD_EMPTY,
      value: '3344',
      expected: '33444',
      addition: '4',
      length: 20,
      offset: 1,
    },
    {
      formatter: FORMATTER_CARD_DASH,
      value: '3344',
      expected: '3344-4',
      addition: '4',
      length: 20,
      offset: 2,
    },
    {
      formatter: FORMATTER_CARD_SPACE,
      value: '3344',
      expected: '3344 4',
      addition: '4',
      length: 20,
      offset: 2,
      separator: ' ',
    },
    {
      formatter: FORMATTER_GENERAL,
      value: '334',
      expected: '3344',
      addition: '4',
      length: 4,
      offset: 1,
    },
    {
      formatter: FORMATTER_DATE,
      value: '12 / 2',
      expected: '12 / 22',
      addition: '2',
      length: 7,
      offset: 1,
    },
    {
      formatter: FORMATTER_MONTH,
      value: '',
      expected: '04',
      addition: '4',
      length: 2,
      offset: 2,
    },
    {
      formatter: FORMATTER_GENERAL,
      value: '1',
      expected: '11',
      addition: '1',
      length: 2,
      offset: 1,
    },
  ];

  for (const field of SINGLE_DIGIT_TEST_DATA) {
    it('should add a single digit to input field', () => {
      const cursorIdx = field.value.length;
      const result = field.formatter.add(field.value, field.addition, cursorIdx, cursorIdx, field.length);
      expect(result.value).toEqual(field.expected);
      expect(result.offset).toEqual(field.offset);
    });
  }

  const MULTIPLE_DIGIT_TEST_DATA = [
    {
      formatter: FORMATTER_CARD_EMPTY,
      value: '33334444',
      expected: '3311144',
      addition: '111',
      length: 20,
      offset: 3,
      begin: 2,
      end: 6,
    },
    {
      formatter: FORMATTER_CARD_DASH,
      value: '3333-4444',
      expected: '3311-144',
      addition: '111',
      length: 20,
      offset: 4,
      begin: 2,
      end: 7,
    },
    {
      formatter: FORMATTER_CARD_SPACE,
      value: '3333 4444',
      expected: '3311 144',
      addition: '111',
      length: 20,
      offset: 4,
      begin: 2,
      end: 7,
    },
    {
      formatter: FORMATTER_GENERAL,
      value: '3344',
      expected: '3355',
      addition: '55',
      length: 4,
      offset: 2,
      begin: 2,
      end: 4,
    },
    {
      formatter: FORMATTER_DATE,
      value: '12 / 22',
      expected: '01 / 32',
      addition: '3',
      length: 7,
      offset: 5,
      begin: 1,
      end: 6,
    },
    {
      formatter: FORMATTER_MONTH,
      value: '11',
      expected: '04',
      addition: '4',
      length: 2,
      offset: 2,
      begin: 0,
      end: 2,
    },
    {
      formatter: FORMATTER_GENERAL,
      value: '11',
      expected: '33',
      addition: '33',
      length: 2,
      offset: 2,
      begin: 0,
      end: 2,
    },
  ];

  for (const field of MULTIPLE_DIGIT_TEST_DATA) {
    it('should replace selected digits from input field with other digits', () => {
      const result = field.formatter.add(field.value, field.addition, field.begin, field.end, field.length);
      expect(result.value).toEqual(field.expected);
      expect(result.offset).toEqual(field.offset);
    });
  }

  const FIELD_FORMATTER_TEST_DATA = [
    {
      formatter: FORMATTER_CARD_EMPTY,
      value: '11222',
      expected: '11222',
      length: 20,
    },
    {
      formatter: FORMATTER_CARD_SPACE,
      value: '11222',
      expected: '1122 2',
      length: 20,
    },
    {
      formatter: FORMATTER_CARD_DASH,
      value: '11222',
      expected: '1122-2',
      length: 20,
    },
    {
      formatter: FORMATTER_GENERAL,
      value: '11222',
      expected: '1122',
      length: 4,
    },
    {
      formatter: FORMATTER_DATE,
      value: '1122',
      expected: '11 / 22',
      length: 7,
    },
    {
      formatter: FORMATTER_MONTH,
      value: '1224',
      expected: '12',
      length: 2,
    },
    {
      formatter: FORMATTER_GENERAL,
      value: '113',
      expected: '11',
      length: 2,
    },
  ];

  for (const field of FIELD_FORMATTER_TEST_DATA) {
    it('should format field', () => {
      const result = field.formatter.format(field.value, field.length);
      expect(result.value).toEqual(field.expected);
      expect(result.offset).toBeUndefined();
    });
  }
});

import { FormatterUtils } from './formatter-utils';
import { FieldFormatter, Result } from './formatter';

export class CardNumberFormatter implements FieldFormatter {
  constructor(private separator: string) {}

  add(value: string, addition: string, begin: number, end: number, maxLength: number): Result {
    return this.separator.length === 0
      ? FormatterUtils.formatToSize(value, addition, begin, end, maxLength)
      : this.processAddition(value, addition, begin, end, maxLength);
  }

  del(value: string, begin: number, end: number): Result {
    const result = FormatterUtils.processDeleteKey(value, begin, end);
    result.value = this.formatAfterDelete(result.value);
    return result;
  }

  backspace(value: string, begin: number, end: number): Result {
    const result = FormatterUtils.processBackspaceKey(value, begin, end);
    result.value = this.formatAfterDelete(result.value);
    return result;
  }

  format(value: string, maxLength: number): Result {
    const matcher = new RegExp(this.separator, 'g');
    const strippedValue = value.replace(matcher, '');
    const trimmedValue = FormatterUtils.cutToSize(strippedValue, maxLength);
    const formattedValue = this.formatValue(trimmedValue);
    return { value: formattedValue, offset: undefined };
  }

  private formatAfterDelete(value: string): string {
    if (this.separator.length !== 0) {
      const strippedValue = value.replace(new RegExp(this.separator, 'g'), '');
      return this.formatValue(strippedValue);
    }
    return value;
  }

  private processAddition(value: string, addition: string, begin: number, end: number, maxLength: number): Result {
    const matcher = new RegExp(this.separator, 'g');
    addition = addition.replace(matcher, '');
    const adjustedValue = FormatterUtils.adjustValue(value, addition, begin, end);
    const strippedValue = adjustedValue.replace(matcher, '');
    const trimmedValue = FormatterUtils.cutToSize(strippedValue, maxLength);
    const formattedValue = this.formatValue(trimmedValue);
    const separatorsWithin = FormatterUtils.count(formattedValue, this.separator, begin, begin + addition.length);
    const offset = addition.length + separatorsWithin;
    return { value: formattedValue, offset };
  }

  private formatValue(strippedValue: string): string {
    let formattedValue = '';
    for (let i = 0; i < strippedValue.length;) {
      formattedValue += strippedValue[i];
      if (++i % 4 === 0 && i < strippedValue.length) {
        formattedValue += this.separator;
      }
    }
    return formattedValue;
  }
}

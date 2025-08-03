import { FormatterUtils } from './formatter-utils';
import { FieldFormatter, Result } from './formatter';

export class ExpiryMonthFormatter implements FieldFormatter {
  add(value: string, addition: string, begin: number, end: number): Result {
    return this.processAddition(value, addition, begin, end);
  }

  del(value: string, begin: number, end: number): Result {
    const result = FormatterUtils.processDeleteKey(value, begin, end);
    result.value = this.formatValue(result.value);
    return result;
  }

  backspace(value: string, begin: number, end: number): Result {
    const result = FormatterUtils.processBackspaceKey(value, begin, end);
    result.value = this.formatValue(result.value);
    return result;
  }

  format(value: string): Result {
    return { value: this.formatValue(value), offset: undefined };
  }

  private processAddition(value: string, addition: string, begin: number, end: number): Result {
    const adjustedValue = FormatterUtils.adjustValue(value, addition, begin, end);
    const formattedValue = this.formatValue(adjustedValue);
    const offset = /^[2-9]\d{0,}$/.test(addition) ? 2 : addition.length;
    return { value: formattedValue, offset };
  }

  private formatValue(value: string): string {
    if (/^([2-9]|1[3-9])\d{0,}$/.test(value)) {
      return `0${value.charAt(0)}`;
    }
    if (/^00\d{0,}$/.test(value)) {
      return '0';
    }
    return FormatterUtils.cutToSize(value, 2);
  }
}

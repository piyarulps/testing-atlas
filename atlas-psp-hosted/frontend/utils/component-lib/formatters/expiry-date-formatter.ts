import { FormatterUtils } from './formatter-utils';
import { FieldFormatter, Result } from './formatter';

export class ExpiryDateFormatter implements FieldFormatter {
  add(value: string, addition: string, begin: number, end: number): Result {
    const adjustedValue = FormatterUtils.adjustValue(value, addition, begin, end);
    const formattedValue = this.formatValue(adjustedValue);
    const offset = this.resolveOffset(value, addition, begin);
    return { value: formattedValue, offset };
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

  private formatValue(value: string): string {
    const valueParts = /^(\d{0,})\D{0,}(\d{0,})/.exec(value);
    let monthPart = valueParts[1] || '';
    let yearPart = valueParts[2] || '';
    let monthReminder = '';
    if (/^([2-9]|1[3-9])\d{0,}$/.test(monthPart)) {
      monthReminder = monthPart.substr(1) || '';
      monthPart = `0${monthPart.charAt(0)}`;
    } else if (/^(0[1-9]|1[0-2])\d{0,}$/.test(monthPart)) {
      monthReminder = monthPart.substr(2) || '';
      monthPart = monthPart.substr(0, 2);
    } else if (/^00\d{0,}$/.test(monthPart)) {
      monthReminder = monthPart.substr(1) || '';
      monthPart = '0';
    }
    yearPart = monthReminder + yearPart;
    yearPart = yearPart.substr(0, 2);
    return yearPart.length > 0 || monthPart.length === 2 ? `${monthPart} / ${yearPart}` : monthPart;
  }

  private resolveOffset(value: string, addition: string, begin: number): number {
    const valueChar = value[begin];
    if (valueChar && /\D/.test(valueChar) && begin !== 0) {
      let skipOffset = 0;
      for (let i = begin; ; ++i) {
        if (!value[i] || /\d/.test(value[i])) {
          break;
        }
        skipOffset += 1;
      }
      return addition.length + skipOffset;
    }
    if (begin === 0) {
      if (/^([2-9]|1[3-9])\d{0,}$/.test(addition)) {
        return addition.length + 4;
      }
      if (/^(0[1-9]|1[0-2])\d{0,}$/.test(addition)) {
        return addition.length + 3;
      }
      if (/^00\d{0,}$/.test(addition)) {
        return addition.length + 3;
      }
    } else if (begin === 1) {
      if (/^[3-9]\d{0,}$/.test(addition) && value[0] === '1') {
        return addition.length + 4;
      }
      if (value[0] === '0' || /^[0-2]\d{0,}$/.test(addition)) {
        return addition.length + 3;
      }
    }
    return addition.length;
  }
}

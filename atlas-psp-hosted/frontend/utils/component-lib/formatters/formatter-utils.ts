import { Result } from './formatter';

export class FormatterUtils {
  public static processDeleteKey(value: string, begin: number, end: number): Result {
    return begin !== end
      ? { value: value.substr(0, begin) + value.substr(end), offset: 0 }
      : { value: value.substr(0, begin) + value.substr(end + 1), offset: 0 };
  }

  public static processBackspaceKey(value: string, begin: number, end: number): Result {
    return begin !== end
      ? { value: value.substr(0, begin) + value.substr(end), offset: 0 }
      : { value: value.substr(0, begin - 1) + value.substr(end), offset: -1 };
  }

  public static formatToSize(value: string, addition: string, begin: number, end: number, maxLength: number): Result {
    let formattedValue = FormatterUtils.adjustValue(value, addition, begin, end);
    formattedValue = FormatterUtils.cutToSize(formattedValue, maxLength);
    const offset = addition.length;
    return { value: formattedValue, offset };
  }

  public static adjustValue(value: string, addition: string, begin: number, end: number): string {
    return value.substr(0, begin) + addition + value.substr(end);
  }

  public static cutToSize(value: string, maxLength: number): string {
    return value.length > maxLength ? value.substring(0, maxLength) : value;
  }

  public static count(value: string, char: string, start: number, end: number): number {
    let counter = 0;
    for (let i = start; i < end; ++i) {
      if (value[i] === char) {
        counter += 1;
      }
    }
    return counter;
  }
}

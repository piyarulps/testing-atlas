import { FormatterUtils } from './formatter-utils';
import { FieldFormatter, Result } from './formatter';

export class GeneralFormatter implements FieldFormatter {
  add(value: string, addition: string, begin: number, end: number, maxLength: number): Result {
    return FormatterUtils.formatToSize(value, addition, begin, end, maxLength);
  }

  del(value: string, begin: number, end: number): Result {
    return FormatterUtils.processDeleteKey(value, begin, end);
  }

  backspace(value: string, begin: number, end: number): Result {
    return FormatterUtils.processBackspaceKey(value, begin, end);
  }

  format(value: string, maxLength: number): Result {
    return { value: FormatterUtils.cutToSize(value, maxLength), offset: undefined };
  }
}

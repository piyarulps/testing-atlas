import { FieldType } from 'common/field-type';

export class FieldState {
  isEmpty = true;

  isValid = false;

  cardBrand: string;

  private fieldType: FieldType;

  constructor(fieldType: FieldType) {
    this.fieldType = fieldType;
  }

  getFieldType(): FieldType {
    return this.fieldType;
  }
}

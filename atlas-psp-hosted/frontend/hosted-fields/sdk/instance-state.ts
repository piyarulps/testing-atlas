import { FieldState } from 'sdk/field-state';
import { FieldType } from 'common/field-type';

export class InstanceState {
  private fieldsStates = new Array<FieldState>();

  addField(fieldType: FieldType): void {
    this.fieldsStates.push(new FieldState(fieldType));
  }

  areAllFieldsValid(): boolean {
    return this.fieldsStates.find((fieldState) =>
      !fieldState.isValid) === undefined;
  }

  getCardBrand(): string {
    return this.forField(FieldType.CardNumber).cardBrand;
  }

  isExpiryDateConfiguration(): boolean {
    return this.fieldsStates.find((fieldState) =>
      fieldState.getFieldType() === FieldType.ExpiryDate) !== undefined;
  }

  forField(fieldType: FieldType): FieldState {
    return this.fieldsStates.find((field) =>
      field.getFieldType() === fieldType);
  }
}

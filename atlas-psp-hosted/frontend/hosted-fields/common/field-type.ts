/**
 * Represents all possible hosted field types
 */
export enum FieldType {
  CardNumber = 1, // Start enumeration from 1
  Cvv,
  ExpiryDate,
  ExpiryMonth,
  ExpiryYear,
}

export class FieldTypeUtils {
  public static readonly all = [
    FieldType.CardNumber,
    FieldType.Cvv,
    FieldType.ExpiryDate,
    FieldType.ExpiryMonth,
    FieldType.ExpiryYear,
  ];

  public static humanize(fieldType: FieldType): string {
    return FieldType[fieldType]
      .split(/(?=[A-Z])/g)
      .join(' ')
      .toLowerCase();
  }

  public static fromString(value: string): FieldType {
    value = value.toLowerCase().trim();
    for (const field of FieldTypeUtils.all) {
      if (FieldType[field].toLowerCase() === value) {
        return field;
      }
    }
  }

  public static fromTypeToString(fieldType: FieldType): string {
    return FieldType[fieldType]
      .split(/(?=[A-Z])/g)
      .join('-')
      .toLowerCase();
  }

  public static toPropertyName(fieldType: FieldType): string {
    const name = FieldType[fieldType];
    return name.charAt(0).toLowerCase() + name.substring(1);
  }
}

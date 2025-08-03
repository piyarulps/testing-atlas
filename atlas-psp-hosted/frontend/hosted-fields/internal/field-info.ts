import { FieldType } from 'common/field-type';

/**
 * Holds information about the current hosted field
 */
class FieldInfo {
  instanceId = '';

  type: FieldType;
}

const fieldInfo = new FieldInfo();

export { fieldInfo, FieldInfo };

import { FieldType } from 'common/field-type';
import { InstanceConfiguration } from 'common/instance-context';
import { Style } from 'hosted-utils';

/**
 * Represents structure of a message containing configuration send to hosted fields
 */
export class ConfigurationMessage {
  constructor(
    public instanceId: string,
    public fieldType: FieldType,
    public placeholder: string,
    public accessibilityLabel: string,
    public accessibilityErrorMessage: string,
    public separator: string,
    public style: Style,
    public instanceConfiguration: InstanceConfiguration,
    public optionalCvv: boolean,
    public maskCvv: boolean,
  ) {}
}

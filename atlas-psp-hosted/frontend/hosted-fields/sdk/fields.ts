import { FieldType } from 'common/field-type';
import { HostedError } from 'hosted-utils';
import { HostedFields } from 'sdk/hosted-fields';
import { HostedFieldsHelper } from 'sdk/helper';
import { EventCallback, EventSubscriberConfigurator } from 'sdk/event/event-listener-configuration';
import { Field, SUPPORTED_EVENTS } from 'sdk/field';

export class FieldsCollection implements Field {
  isEmpty(): boolean {
    throw HostedError.createMethodNotSupportedForMultipleFieldsError(this.helper.id);
  }

  isValid(): boolean {
    throw HostedError.createMethodNotSupportedForMultipleFieldsError(this.helper.id);
  }

  on: (events: string, callback: EventCallback) => Field;

  constructor(fieldTypes: FieldType[], private helper: HostedFieldsHelper, instance: HostedFields) {
    EventSubscriberConfigurator.apply(this, fieldTypes, SUPPORTED_EVENTS, instance, helper);
  }
}

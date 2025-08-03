import { FieldType } from 'common/field-type';
import { HostedFields } from 'sdk/hosted-fields';
import { HostedFieldsHelper } from 'sdk/helper';
import { InteractionEvent } from 'common/event-type';
import { EventCallback, EventSubscriber, EventSubscriberConfigurator } from 'sdk/event/event-listener-configuration';

export const SUPPORTED_EVENTS = [
  InteractionEvent.Focus,
  InteractionEvent.Blur,
  InteractionEvent.Valid,
  InteractionEvent.Invalid,
  InteractionEvent.FieldValueChange,
  InteractionEvent.InvalidCharacter,
];

export interface Field extends EventSubscriber {
  isEmpty(): boolean;
  isValid(): boolean;
}

export class FieldImpl implements Field {
  isEmpty: () => boolean;

  isValid: () => boolean;

  on: (events: string, callback: EventCallback) => Field;

  constructor(fieldType: FieldType, helper: HostedFieldsHelper, instance: HostedFields) {
    this.isEmpty = (): boolean =>
      helper.instanceState.forField(fieldType).isEmpty;
    this.isValid = (): boolean =>
      helper.instanceState.forField(fieldType).isValid;
    EventSubscriberConfigurator.apply(this, [fieldType], SUPPORTED_EVENTS, instance, helper);
  }
}

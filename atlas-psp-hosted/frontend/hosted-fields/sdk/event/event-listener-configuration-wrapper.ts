import { EventMessage } from 'common/messages/event';
import { FieldType } from 'common/field-type';
import { HostedFields } from 'sdk/hosted-fields';
import { HostedFieldsHelper } from 'sdk/helper';
import { BasicValidation, HostedError, MessageCallback } from 'hosted-utils';
import { EventCallback, HostedFieldsEvent } from 'sdk/event/event-listener-configuration';
import { InteractionEvent, InteractionEventUtils } from 'common/event-type';

export class EventListenerConfigurationWrapper {
  constructor(
    public events: string,
    public callback: EventCallback,
    public supportedEvents: InteractionEvent[],
    private instanceId: string,
  ) {}

  validate(): void {
    this.validateCallbackFunctionPresent();
    this.validateEvents();
  }

  resolveInteractionEvents(): InteractionEvent[] {
    const interactionEvents = new Array<InteractionEvent>();
    const eventsList = this.events
      .trim()
      .replace(/\s\s+/g, ' ')
      .split(' ');
    for (const eventName of eventsList) {
      const interactionEvent = InteractionEventUtils.fromString(eventName);
      if (interactionEvents.indexOf(interactionEvent) === -1) {
        interactionEvents.push(interactionEvent);
      }
    }
    return interactionEvents;
  }

  prepareCallback(instance: HostedFields, helper: HostedFieldsHelper, fieldType: FieldType): MessageCallback {
    return (message: EventMessage): void => {
      const event = this.prepareEvent(helper, message, fieldType);
      const callbackContext = event.target.containerElement;
      this.callback.call(callbackContext, instance, event);
    };
  }

  private validateCallbackFunctionPresent(): void {
    if (!BasicValidation.isFunction(this.callback)) {
      throw HostedError.createInvalidCallbackError(this.instanceId);
    }
  }

  private validateEvents(): void {
    if (!BasicValidation.isProvided(this.events)) {
      throw HostedError.createMissingEventsError(this.instanceId);
    }
    if (!BasicValidation.isString(this.events)) {
      throw HostedError.createEventsShouldBeStringError(this.instanceId);
    }
    this.events = this.events.trim().replace(/\s\s+/g, ' ');
    const eventsList = this.events.split(' ');
    if (this.events.length === 0 || eventsList.length === 0) {
      throw HostedError.createMissingEventsError(this.instanceId);
    }
    for (const eventName of eventsList) {
      const interactionEvent = InteractionEventUtils.fromString(eventName);
      if (!interactionEvent || this.supportedEvents.indexOf(interactionEvent) === -1) {
        throw HostedError.createEventWithNameNotSupportedError(eventName, this.instanceId);
      }
    }
  }

  private prepareEvent(helper: HostedFieldsHelper, message: EventMessage, fieldType: FieldType): HostedFieldsEvent {
    return {
      type: InteractionEvent[message.type],
      target: {
        fieldName: FieldType[fieldType],
        containerElement: helper.getContainer(fieldType),
      },
      data: {
        isEmpty: message.isEmpty,
        cardBrand: message.cardBrand,
      },
    };
  }
}

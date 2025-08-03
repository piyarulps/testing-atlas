import { EventListenerConfigurationWrapper } from 'sdk/event/event-listener-configuration-wrapper';
import { FieldType } from 'common/field-type';
import { HostedFields } from 'sdk/hosted-fields';
import { HostedFieldsHelper } from 'sdk/helper';
import { InteractionEvent, InteractionEventUtils } from 'common/event-type';

export interface EventCallback {
  (instance: HostedFields, event: HostedFieldsEvent): void;
}

export interface EventSubscriber {
  on(events: string, callback: EventCallback): EventSubscriber;
}

export type HostedFieldsEvent = {
  type: string;
  target: {
    fieldName: string;
    containerElement: HTMLElement;
  };
  data: {
    isEmpty: boolean;
    cardBrand: string;
  };
};

export class EventSubscriberConfigurator {
  public static apply(
    subsriber: EventSubscriber,
    fieldTypes: FieldType[],
    supportedEvents: InteractionEvent[],
    instance: HostedFields,
    helper: HostedFieldsHelper,
  ): void {
    subsriber.on = (events: string, callback: EventCallback): EventSubscriber => {
      const wrapper = new EventListenerConfigurationWrapper(events, callback, supportedEvents, helper.id);
      EventSubscriberConfigurator.subscribeListener(instance, helper, wrapper, fieldTypes);
      return subsriber;
    };
    EventSubscriberConfigurator.createShorthandEventSubscribers(subsriber, supportedEvents);
  }

  private static createShorthandEventSubscribers(subscriber: EventSubscriber, events: InteractionEvent[]): void {
    for (const event of events) {
      const propertyName = InteractionEventUtils.toPropertyName(event);
      (subscriber as any)[propertyName] = (callback: EventCallback): EventSubscriber => {
        subscriber.on(InteractionEvent[event], callback);
        return subscriber;
      };
    }
  }

  private static subscribeListener(
    instance: HostedFields,
    helper: HostedFieldsHelper,
    wrapper: EventListenerConfigurationWrapper,
    fieldTypes: FieldType[],
  ): void {
    wrapper.validate();

    for (const fieldType of fieldTypes) {
      for (const interactionEvent of wrapper.resolveInteractionEvents()) {
        const callback = wrapper.prepareCallback(instance, helper, fieldType);
        helper.subscribe(interactionEvent, callback, fieldType);
      }
    }
  }
}

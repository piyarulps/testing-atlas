import { EventMessage } from 'common/messages/event';
import { FieldType } from 'common/field-type';
import { HostedError } from 'hosted-utils';
import { HostedFields } from 'sdk/hosted-fields';
import { HostedFieldsHelper } from 'sdk/helper';
import { instances } from 'sdk/instances';
import { matchErrorResponse } from 'sdk/spec-util.spec';
import { MessageCallback } from 'common/managed-communication';
import {
  EventCallback,
  EventSubscriber,
  EventSubscriberConfigurator,
  HostedFieldsEvent,
} from 'sdk/event/event-listener-configuration';
import { InteractionEvent, InteractionEventUtils } from 'common/event-type';

const SUPPORTED_EVENTS = [
  InteractionEvent.Focus,
  InteractionEvent.Blur,
  InteractionEvent.Valid,
  InteractionEvent.Invalid,
  InteractionEvent.FieldValueChange,
  InteractionEvent.CardBrandRecognition,
  InteractionEvent.InvalidCharacter,
];

describe('[UNIT TEST] Event subscriber configurator.', () => {
  describe('basic functionality', () => {
    let subscriber: EventSubscriber;
    let instanceMock: HostedFields;
    let helperMock: HostedFieldsHelper;

    beforeAll(() => {
      subscriber = {} as EventSubscriber;
      instanceMock = {
        toString: () =>
          'HostedFields',
      } as HostedFields;
      helperMock = new HostedFieldsHelper('123');
      EventSubscriberConfigurator.apply(subscriber, [FieldType.Cvv], SUPPORTED_EVENTS, instanceMock, helperMock);
    });

    afterAll(() => {
      instances.clear();
    });

    SUPPORTED_EVENTS.forEach((event) => {
      it(`should create ${InteractionEventUtils.toPropertyName(event)} event registration methods`, () => {
        const shorthandMethodName = InteractionEventUtils.toPropertyName(event);
        expect((subscriber as any)[shorthandMethodName]).toEqual(jasmine.any(Function));
      });
    });

    it('should have on method', () => {
      expect(subscriber.on).toEqual(jasmine.any(Function));
    });

    [null, undefined, '', 3, [], {}].forEach((callback) => {
      it(`should throw exception on validation when callback is ${JSON.stringify(callback)}`, () => {
        try {
          subscriber.on('Valid', callback as EventCallback);
          fail('Should have thrown error.');
        } catch (e) {
          matchErrorResponse(e, HostedError.createInvalidCallbackError(helperMock.id));
        }
      });
    });

    [null, undefined, '', '  '].forEach((events) => {
      it('should throw exception on validation when events are not present', () => {
        try {
          subscriber.on(events, () => { /* empty function */ });
          fail('Should have thrown error.');
        } catch (e) {
          matchErrorResponse(e, HostedError.createMissingEventsError(helperMock.id));
        }
      });
    });

    [{}, (): void => { /* empty function */ }, 3, []].forEach((events) => {
      it('should throw exception on validation when events are wrong type', () => {
        try {
          subscriber.on(events as string, () => { /* empty function */ });
          fail('Should have thrown error.');
        } catch (e) {
          matchErrorResponse(e, HostedError.createEventsShouldBeStringError(helperMock.id));
        }
      });
    });

    it('should throw exception on validation when unsupported event name is passed', () => {
      try {
        subscriber.on('doStuff', () => { /* empty function */ });
        fail('Should have thrown error.');
      } catch (e) {
        matchErrorResponse(e, HostedError.createEventWithNameNotSupportedError('doStuff', helperMock.id));
      }
    });
  });

  describe('event trigger', () => {
    let instanceMock: HostedFields;
    let helperMock: HostedFieldsHelper;
    let helperSubscribeSpy: jasmine.Spy;
    let helperGetContainerSpy: jasmine.Spy;

    beforeEach(() => {
      instanceMock = {
        toString: () =>
          'HostedFields',
      } as HostedFields;
      helperMock = new HostedFieldsHelper('1234');
      helperSubscribeSpy = spyOn(helperMock, 'subscribe').and.stub();
      helperGetContainerSpy = spyOn(helperMock, 'getContainer').and.stub();
    });

    afterEach(() => {
      instances.clear();
    });

    SUPPORTED_EVENTS.forEach((event) => {
      it(`should invoke on from ${InteractionEventUtils.toPropertyName(event)} method`, () => {
        const shorthandSubsciber = {} as EventSubscriber;
        EventSubscriberConfigurator.apply(shorthandSubsciber, [FieldType.Cvv], [event], instanceMock, helperMock);
        const onSpy = spyOn(shorthandSubsciber, 'on').and.stub();

        const shorthandMethodName = InteractionEventUtils.toPropertyName(event);
        (shorthandSubsciber as any)[shorthandMethodName](() => { /* empty function */ });

        expect(onSpy).toHaveBeenCalledWith(InteractionEvent[event], jasmine.any(Function));
      });
    });

    it('should call helper subscribe from on method', () => {
      const eventSubscriber = {} as EventSubscriber;
      EventSubscriberConfigurator.apply(
        eventSubscriber,
        [FieldType.Cvv],
        [InteractionEvent.Blur],
        instanceMock,
        helperMock,
      );

      eventSubscriber.on('blur', () => { /* empty function */ });

      expect(helperSubscribeSpy).toHaveBeenCalledWith(InteractionEvent.Blur, jasmine.any(Function), FieldType.Cvv);
    });

    it('should invoke callback on event', (done: DoneFn) => {
      const containerElement = document.createElement('div');
      const eventSubscriber = {} as EventSubscriber;
      EventSubscriberConfigurator.apply(
        eventSubscriber,
        [FieldType.Cvv],
        [InteractionEvent.Blur],
        instanceMock,
        helperMock,
      );

      helperGetContainerSpy.and.returnValue(containerElement);

      helperSubscribeSpy.and.callFake((event: InteractionEvent, callback: MessageCallback) => {
        const message = new EventMessage();
        message.type = event;
        message.isEmpty = true;
        message.cardBrand = 'Amex';
        callback(message);
      });

      eventSubscriber.on('blur', (instance: HostedFields, event: HostedFieldsEvent) => {
        expect(instance).toBe(instanceMock);
        expect(event.type).toEqual(InteractionEvent[InteractionEvent.Blur]);
        expect(event.target.fieldName).toEqual(FieldType[FieldType.Cvv]);
        expect(event.target.containerElement).toEqual(containerElement);
        expect(event.data.isEmpty).toBeTruthy();
        expect(event.data.cardBrand).toEqual('Amex');
        done();
      });
    });
  });
});

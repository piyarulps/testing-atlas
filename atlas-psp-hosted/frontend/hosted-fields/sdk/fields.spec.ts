import { EventSubscriberConfigurator } from 'sdk/event/event-listener-configuration';
import { FieldImpl } from 'sdk/field';
import { FieldsCollection } from 'sdk/fields';
import { FieldType } from 'common/field-type';
import { HostedError } from 'hosted-utils';
import { HostedFields } from 'sdk/hosted-fields';
import { HostedFieldsHelper } from 'sdk/helper';
import { InstanceState } from 'sdk/instance-state';
import { InteractionEvent } from 'common/event-type';
import { matchErrorResponse } from 'sdk/spec-util.spec';

const SUPPORTED_EVENTS = [
  InteractionEvent.Focus,
  InteractionEvent.Blur,
  InteractionEvent.Valid,
  InteractionEvent.Invalid,
  InteractionEvent.FieldValueChange,
  InteractionEvent.InvalidCharacter,
];

describe('[UNIT TEST] Field.', () => {
  let instanceMock: HostedFields;
  let eventSubscriberConfiguratorApplySpy: jasmine.Spy;
  let helperMock: HostedFieldsHelper;

  beforeAll(() => {
    instanceMock = {
      toString: () =>
        'HostedFields',
    } as HostedFields;
  });

  beforeEach(() => {
    eventSubscriberConfiguratorApplySpy = spyOn(EventSubscriberConfigurator, 'apply').and.stub();
    helperMock = {
      toString: () =>
        'Helper',
    } as HostedFieldsHelper;
  });

  describe('single', () => {
    let field: FieldImpl;
    let forFieldSpy: jasmine.Spy;

    beforeEach(() => {
      helperMock.instanceState = jasmine.createSpyObj('State', ['forField']) as InstanceState;
      forFieldSpy = helperMock.instanceState.forField as jasmine.Spy;
      field = new FieldImpl(FieldType.ExpiryDate, helperMock, instanceMock);
    });

    it('should query the instance state for is empty', () => {
      forFieldSpy.and.returnValue({ isEmpty: true });
      const isEmpty = field.isEmpty();

      expect(isEmpty).toBeTruthy();
      expect(forFieldSpy).toHaveBeenCalledWith(FieldType.ExpiryDate);
    });

    it('should query the instance state for is valid', () => {
      forFieldSpy.and.returnValue({ isValid: true });
      const isValid = field.isValid();

      expect(isValid).toBeTruthy();
      expect(forFieldSpy).toHaveBeenCalledWith(FieldType.ExpiryDate);
    });

    it('should configure event subscription events', () => {
      expect(eventSubscriberConfiguratorApplySpy).toHaveBeenCalledWith(
        field,
        [FieldType.ExpiryDate],
        SUPPORTED_EVENTS,
        instanceMock,
        helperMock,
      );
    });
  });

  describe('collection', () => {
    const FIELD_TYPES = [FieldType.ExpiryDate, FieldType.CardNumber];
    let field: FieldsCollection;

    beforeEach(() => {
      field = new FieldsCollection(FIELD_TYPES, helperMock, instanceMock);
    });

    it('should throw error for is empty check', (done: DoneFn) => {
      try {
        field.isEmpty();
        fail();
      } catch (error) {
        matchErrorResponse(error, HostedError.createMethodNotSupportedForMultipleFieldsError(helperMock.id));
        done();
      }
    });

    it('should throw error for is valid check', (done: DoneFn) => {
      try {
        field.isValid();
        fail();
      } catch (error) {
        matchErrorResponse(error, HostedError.createMethodNotSupportedForMultipleFieldsError(helperMock.id));
        done();
      }
    });

    it('should configure event subscription events', () => {
      expect(eventSubscriberConfiguratorApplySpy).toHaveBeenCalledWith(
        field,
        FIELD_TYPES,
        SUPPORTED_EVENTS,
        instanceMock,
        helperMock,
      );
    });
  });
});

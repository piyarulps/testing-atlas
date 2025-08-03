import * as Utilities from 'common/utilities';
import { collectFrameReferences } from 'internal/frame-reference-collector';
import { fieldInfo } from 'internal/field-info';
import { SDKCommunication } from 'internal/sdk-communication';
import { FieldType, FieldTypeUtils } from 'common/field-type';
import { Logger, LogMessageEntity, LogType } from 'hosted-utils';

const EXPECTED_FIELDS_DATE = [FieldType.CardNumber, FieldType.Cvv, FieldType.ExpiryDate];
const EXPECTED_FIELDS_MONTH = [FieldType.CardNumber, FieldType.Cvv, FieldType.ExpiryMonth, FieldType.ExpiryYear];

describe('[UNIT TEST] Frame reference collector.', () => {
  let loggerSpy: jasmine.Spy;

  beforeEach(() => {
    loggerSpy = spyOn(Logger, 'log');
    spyOn(Utilities, 'constructLogDetails');
    SDKCommunication.clear();
  });

  [
    { set: 'ExpiryDateConfiguration', expected: EXPECTED_FIELDS_DATE },
    { set: 'ExpiryMonthConfiguration', expected: EXPECTED_FIELDS_MONTH },
  ].forEach((config) => {
    it(`should pass if all expected fields are found with configuration for ${config.set}`, () => {
      fieldInfo.type = FieldType.ExpiryDate;
      const frames = createMockIframes(config.expected);
      collectFrameReferences(config.set, frames);
      expect(loggerSpy).not.toHaveBeenCalled();
    });

    it(`should log error for no fields found with configuration for - ${config.set}`, () => {
      const expected = toHumanReadableString(config.expected);
      const frames = createMockIframes([]);
      collectFrameReferences(config.set, frames);
      expect(loggerSpy).toHaveBeenCalledWith(
        new LogMessageEntity(LogType.ERROR, `Expected to find ${expected} fields but found no fields`),
        undefined,
      );
    });

    it(`should report missing fields correctly with configuration for - ${config.set}`, () => {
      const expected = toHumanReadableString(config.expected);
      const frames = createMockIframes([FieldType.CardNumber, FieldType.Cvv]);
      collectFrameReferences(config.set, frames);
      expect(loggerSpy).toHaveBeenCalledWith(
        new LogMessageEntity(LogType.ERROR, `Expected to find ${expected} fields but found card number,cvv`),
        undefined,
      );
    });
  });

  function createMockIframes(fieldTypes: FieldType[]): Window {
    const frames = jasmine.createSpyObj('Window', ['alert']);
    for (let i = 0; i < fieldTypes.length; i++) {
      frames[i] = jasmine.createSpyObj('Window', ['alert']);
      frames[i].location = {
        href: window.location.href,
      };
      frames[i].document = {
        fieldInfo: {
          instanceId: fieldInfo.instanceId,
          type: fieldTypes[i],
        },
      };
    }
    frames.length = fieldTypes.length;
    return frames;
  }

  function toHumanReadableString(fieldTypes: FieldType[]): string {
    const humanReadableFields = new Array<string>();
    for (const fieldType of fieldTypes) {
      humanReadableFields.push(FieldTypeUtils.humanize(fieldType));
    }
    return humanReadableFields.toString();
  }
});

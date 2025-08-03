import { LogDetails } from 'hosted-utils';
import { constructLogDetails, isEmptyObject } from 'common/utilities';
import { InstanceConfiguration, instanceContext } from 'common/instance-context';

describe('[UNIT TEST] Utilities.', () => {
  describe('isEmptyObject.', () => {
    it('should return true for {}', () => {
      expect(isEmptyObject({})).toBe(true);
    });
    it('should return true for null', () => {
      expect(isEmptyObject(null)).toBe(true);
    });
    it('should return true for undefined', () => {
      expect(isEmptyObject(undefined)).toBe(true);
    });
    it('should return true for []', () => {
      expect(isEmptyObject([])).toBe(true);
    });
    it('should return false for not empty object', () => {
      const isEmpty = isEmptyObject({ test: 'test' });
      expect(isEmpty).toBe(false);
    });
  });

  describe('constructLogDetails.', () => {
    const instanceId = '123';
    const instanceConfiguration: InstanceConfiguration = {
      apiKey: 'API_KEY',
      environmentUrl: 'environmentUrl',
      assetUrl: 'assetUrl',
      hasExpiryDate: true,
    };

    let expectedLogDetails: LogDetails;

    beforeEach(() => {
      spyOn(instanceContext, 'createNewContext').and.stub();
      spyOn(instanceContext, 'forInstanceId')
        .withArgs(instanceId)
        .and.returnValue(instanceConfiguration)
        .withArgs('asdad')
        .and.returnValue(undefined)
        .withArgs(undefined)
        .and.returnValue({
          apiKey: undefined,
          environmentUrl: undefined,
          assetUrl: undefined,
          hasExpiryDate: undefined,
        });

      expectedLogDetails = {
        environmentUrl: instanceConfiguration.environmentUrl,
        clientInfo: {
          correlationId: instanceId,
          apiKey: instanceConfiguration.apiKey,
          version: '$VERSION$',
          appName: 'paysafe.js',
        },
      };
    });

    it('should construct logDetails when instance exists without environmentUrl', () => {
      const logDetails = constructLogDetails(instanceId);
      expect(logDetails).toEqual(expectedLogDetails);
    });

    it('should construct logDetails when instance exists with environmentUrl', () => {
      const logDetails = constructLogDetails(instanceId, 'anotherUrl');
      expectedLogDetails.environmentUrl = 'anotherUrl';
      expect(logDetails).toEqual(expectedLogDetails);
    });

    it('should construct logDetails without instanceId', () => {
      const logDetails = constructLogDetails();
      expect(logDetails).toEqual({
        environmentUrl: undefined,
        clientInfo: {
          correlationId: '',
          apiKey: undefined,
          version: '$VERSION$',
          appName: 'paysafe.js',
        },
      });
    });

    it('should construct logDetails with unknown instanceId', () => {
      const logDetails = constructLogDetails('asdad', 'environmentUrl');
      expectedLogDetails.clientInfo.correlationId = 'asdad';
      expectedLogDetails.clientInfo.apiKey = '';
      expect(logDetails).toEqual(expectedLogDetails);
    });
  });
});

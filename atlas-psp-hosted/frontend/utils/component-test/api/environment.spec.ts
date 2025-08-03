import { Environment } from 'component-lib/api/environment';
import { HostedError } from 'component-lib/errors/error';
import { HostedErrorEntity } from 'component-lib/errors/hosted-error-entity';

describe('Environment', () => {
  const MALFORMED_CUSTOM_URL = 'https://example.com';
  const CUSTOM_URL = `${MALFORMED_CUSTOM_URL}/`;
  const MALFORMED_CUSTOM_ENVIRONMENT = {
    url: MALFORMED_CUSTOM_URL,
    assetsUrl: MALFORMED_CUSTOM_URL,
  };
  const CUSTOM_ENVIRONMENT = { url: CUSTOM_URL, assetsUrl: CUSTOM_URL };
  const EXPECTED_LIVE_URL = 'https://hosted.paysafe.com/';
  const EXPECTED_TEST_URL = 'https://hosted.test.paysafe.com/';
  const VALID_ENVIRONMENTS = [null, undefined, 'LIVE', 'TEST', CUSTOM_ENVIRONMENT];
  const CUSTOM_ENVIRONMENT_REQUEST = { url: CUSTOM_URL };

  for (const environment of VALID_ENVIRONMENTS) {
    it(`should permit valid environment value ${JSON.stringify(environment)}`, () => {
      Environment.validate(environment);
    });
  }

  it('should not permit invalid environment type', () => {
    environmentValidate(3 as any, HostedError.createInvalidEnvironmentOptionsError());
  });

  it('should not permit invalid predefined environment value', () => {
    const environment = 'SANDBOX';
    environmentValidate(environment, HostedError.createEnvironmentDoesntMatchError(environment));
  });

  for (const environment of [
    { url: '', assetsUrl: CUSTOM_URL },
    { url: null, assetsUrl: CUSTOM_URL },
  ]) {
    it(`should not permit invalid custom url ${JSON.stringify(environment.url)}`, () => {
      environmentValidate(environment, HostedError.createEnvironmentUrlShouldNotBeEmptyStringError());
    });
  }

  for (const environment of [
    { url: CUSTOM_URL, assetsUrl: '' },
    { url: CUSTOM_URL, assetsUrl: null },
  ]) {
    it(`should not permit invalid custom assets url ${JSON.stringify(environment.assetsUrl)}`, () => {
      environmentValidate(environment, HostedError.createEnvironmentAssetsUrlShouldNotBeEmptyStringError());
    });
  }

  for (const environment of [null, undefined, 'LIVE']) {
    it(`should correctly resolve ${JSON.stringify(environment)} to live urls`, () => {
      expect(Environment.resolveAssetsUrl(environment)).toEqual(EXPECTED_LIVE_URL);
      expect(Environment.resolveEnvironmentUrl(environment)).toEqual(EXPECTED_LIVE_URL);
    });
  }

  it('should correctly resolve TEST to test urls', () => {
    expect(Environment.resolveAssetsUrl('TEST')).toEqual(EXPECTED_TEST_URL);
    expect(Environment.resolveEnvironmentUrl('TEST')).toEqual(EXPECTED_TEST_URL);
  });

  it('should correctly resolve custom environment urls', () => {
    expect(Environment.resolveAssetsUrl(CUSTOM_ENVIRONMENT)).toEqual(CUSTOM_URL);
    expect(Environment.resolveEnvironmentUrl(CUSTOM_ENVIRONMENT)).toEqual(CUSTOM_URL);
  });

  it('should add trailing slash to malformed custom urls', () => {
    expect(Environment.resolveAssetsUrl(MALFORMED_CUSTOM_ENVIRONMENT)).toEqual(CUSTOM_URL);
    expect(Environment.resolveEnvironmentUrl(MALFORMED_CUSTOM_ENVIRONMENT)).toEqual(CUSTOM_URL);
  });

  it('should not request assetsUrl when validating environment for request', () => {
    Environment.validateRequest(CUSTOM_ENVIRONMENT_REQUEST);
  });

  function environmentValidate(environment: string | Environment.ResourceUrls, expectedError: HostedErrorEntity): void {
    try {
      Environment.validate(environment);
      fail('Error excpected');
    } catch (error) {
      expect(error.code).toEqual(expectedError.code);
      expect(error.detailedMessage).toEqual(expectedError.detailedMessage);
      expect(error.displayMessage).toEqual(expectedError.displayMessage);
    }
  }
});

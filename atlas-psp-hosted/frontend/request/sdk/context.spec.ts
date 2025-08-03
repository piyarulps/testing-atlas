import { context } from 'sdk/context';
import { HostedError } from 'hosted-utils';
import { matchError } from 'common/test-util';
import { Options } from 'sdk/public-api';

describe('Context', () => {
  let options: Options;
  let expectedOptions: Options;

  beforeEach(() => {
    options = {
      amount: 1232,
      currency: 'USD',
      country: 'US',
      label: 'Label',
    };
    expectedOptions = JSON.parse(JSON.stringify(options));
  });

  it('init should set the supplied apiKey and options', () => {
    const apiKey
      = 'T1QtMjA2OkItcDEtMC01ODUyOWM5NS0wLTMwMmMwMjE0MTdhMWY3'
      + 'NmJkOGU0NTQ5MWI0M2VkMWYzYTVmYzJmNGJhNzM5NmEzNTAyMTQxYzJlMjkyMzk4NTM3ZTljNDhmYmUwMThkNGYyZjM4ZDU2ZTQ2OWJl';
    expect(context.correlationId.length).toEqual(36);
    expect(context.options).toBeUndefined();

    context.init(apiKey, options);

    expect(context.options).toEqual(expectedOptions);
  });

  it('updateOptions should set the supplied options', () => {
    const newOptions = {
      amount: 3221,
      currency: 'CAD',
      country: 'CA',
      label: 'NewLabel',
    };
    const newExpectedOptions = JSON.parse(JSON.stringify(newOptions));
    context.updateOptions(newOptions);

    expect(context.options).toEqual(newExpectedOptions);
  });

  it('verifyInitialized should pass if options are defined', () => {
    context.options = options;
    context.verifyInitialized();
  });

  it('verifyInitialized should throw error if options are not defined', () => {
    context.options = undefined;
    try {
      context.verifyInitialized();
      fail('Should have thrown error.');
    } catch (error) {
      matchError(error, HostedError.createPaysafeRequestNotInitialized());
    }
  });

  it('verifyNotInitialized should pass if options are not defined', () => {
    context.options = undefined;
    context.verifyNotInitialized();
  });

  it('verifyNotInitialized should throw error if options are defined', () => {
    context.options = options;
    try {
      context.verifyNotInitialized();
      fail('Should have thrown error.');
    } catch (error) {
      matchError(error, HostedError.createPaysafeRequestAlreadyInitialized());
    }
  });
});

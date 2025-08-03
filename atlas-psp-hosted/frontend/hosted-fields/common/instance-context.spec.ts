import { InstanceConfiguration, instanceContext } from 'common/instance-context';

describe('[UNIT TEST] Instance context.', () => {
  const FIRST_INSTANCE_ID = 'b38c2d54-ca2a-45ae-8616-0134c4a6a189';
  const FIRST_INSTANCE: InstanceConfiguration = {
    apiKey: 'API key',
    environmentUrl: 'environment-url',
    assetUrl: 'asset url',
    hasExpiryDate: false,
  };
  const SECOND_INSTANCE_ID = 'secondin-stan-ceid-4587-5472w93wj666';
  const SECOND_INSTANCE: InstanceConfiguration = {
    apiKey: 'second API key',
    environmentUrl: 'env url',
    assetUrl: 'sasat url',
    hasExpiryDate: true,
  };

  beforeAll(() => {
    (instanceContext as any).firstInstanceId = undefined;
    instanceContext.createNewContext(
      FIRST_INSTANCE_ID,
      FIRST_INSTANCE.apiKey,
      FIRST_INSTANCE.environmentUrl,
      FIRST_INSTANCE.assetUrl,
      FIRST_INSTANCE.hasExpiryDate,
    );
    instanceContext.createNewContext(
      SECOND_INSTANCE_ID,
      SECOND_INSTANCE.apiKey,
      SECOND_INSTANCE.environmentUrl,
      SECOND_INSTANCE.assetUrl,
      SECOND_INSTANCE.hasExpiryDate,
    );
  });

  it('forInstanceId should return undefined if invalid instance id is passed', () => {
    const actual = instanceContext.forInstanceId('invalid-instance-id-should-returnundefined');
    expect(actual).toBeUndefined();
  });

  it('forInstanceId should return first istance configuration if present and no instance id passed', () => {
    const actual = instanceContext.forInstanceId();
    expect(actual).toEqual(FIRST_INSTANCE);
  });

  it('forInstanceId should return correct instance configuration if instnace id passed', () => {
    const actual = instanceContext.forInstanceId(SECOND_INSTANCE_ID);
    expect(actual).toEqual(SECOND_INSTANCE);
  });
});

import { Options } from 'sdk/public-api';
import { Environment, generateGUID, HostedError } from 'hosted-utils';

type Context = {
  apiKey: string;
  correlationId: string;
  invocationId: string;
  environmentUrl: string;
  options: Options;
  init: (apiKey: string, options: Options) => void;
  updateOptions: (newOptions: Options) => void;
  verifyInitialized: () => void;
  verifyNotInitialized: () => void;
  setEnvironment: (environment: string | Environment.ResourceUrls) => void;
};

const context: Context = {
  apiKey: '',
  correlationId: generateGUID(),
  invocationId: '',
  environmentUrl: '',
  options: undefined,
  init: (apiKey: string, options: Options): void => {
    context.apiKey = apiKey;
    context.updateOptions(options);
  },
  updateOptions: (newOptions: Options): void => {
    context.options = JSON.parse(JSON.stringify(newOptions));
  },
  verifyInitialized: (): void => {
    if (context.options === undefined) {
      throw HostedError.createPaysafeRequestNotInitialized();
    }
  },
  verifyNotInitialized: (): void => {
    if (context.options !== undefined) {
      throw HostedError.createPaysafeRequestAlreadyInitialized();
    }
  },
  setEnvironment: (environment: string | Environment.ResourceUrls): void => {
    context.environmentUrl = Environment.resolveEnvironmentUrl(environment);
  },
};

export { context };

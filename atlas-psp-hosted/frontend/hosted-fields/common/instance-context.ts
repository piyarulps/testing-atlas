type InstanceConfiguration = {
  apiKey: string;
  environmentUrl: string;
  assetUrl: string;
  hasExpiryDate: boolean;
};

interface Context {
  [instanceId: string]: InstanceConfiguration;
}

class InstanceContext {
  private instanceContexts: Context = {};

  private firstInstanceId: string;

  forInstanceId(instanceId?: string): InstanceConfiguration {
    if (!instanceId) {
      return (
        this.instanceContexts[this.firstInstanceId] || {
          apiKey: undefined,
          environmentUrl: undefined,
          assetUrl: undefined,
          hasExpiryDate: undefined,
        }
      );
    }
    return this.instanceContexts[instanceId];
  }

  createNewContext(
    instanceId: string,
    apiKey: string,
    environmentUrl: string,
    assetUrl: string,
    hasExpiryDate: boolean,
  ): void {
    this.instanceContexts[instanceId] = {
      apiKey,
      environmentUrl,
      assetUrl,
      hasExpiryDate,
    };
    if (!this.firstInstanceId) {
      this.firstInstanceId = instanceId;
    }
  }
}

const instanceContext = new InstanceContext();

export { instanceContext, InstanceConfiguration };

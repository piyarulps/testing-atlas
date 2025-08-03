import { HostedFieldsHelper } from 'sdk/helper';

class HostedFieldsInstancesArray {
  private instances = new Array<HostedFieldsHelper>();

  push(...helpers: HostedFieldsHelper[]): void {
    for (const helper of helpers) {
      this.instances.push(helper);
    }
  }

  findById(id: string): HostedFieldsHelper {
    return this.instances.find((i) =>
      i.id === id);
  }

  clear(): void {
    this.instances.length = 0;
  }
}

const instances = new HostedFieldsInstancesArray();

export { instances };

import { generateGUID } from 'hosted-utils';
import { Injectable } from '@angular/core';

@Injectable()
export class ApmInvocationIdService {
  private invocationId: string;

  public generateNew(): string {
    this.invocationId = generateGUID();

    return this.invocationId;
  }

  public useExisting(): string {
    return this.invocationId;
  }
}

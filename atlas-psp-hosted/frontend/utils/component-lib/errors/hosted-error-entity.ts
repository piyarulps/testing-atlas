import { FieldError } from './field-error';

export class HostedErrorEntity implements Error {
  name = 'HostedErrorEntity';

  message: string;

  fieldErrors: FieldError[];

  constructor(
    public code: string,
    public detailedMessage: string = `There was an error (${code}), please contact our support.`,
    public displayMessage: string = `There was an error (${code}), please contact our support.`,
    public correlationId?: string,
  ) {
    this.message = this.displayMessage;
  }

  toString(): string {
    return JSON.stringify(this);
  }
}

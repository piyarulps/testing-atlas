import { HostedErrorEntity } from 'hosted-utils';

export class AuthenticationResultMessage {
  constructor(public error: HostedErrorEntity, public token?: string) {}
}

import { HostedErrorEntity } from 'hosted-utils';

export function matchError(actual: HostedErrorEntity, expected: HostedErrorEntity): void {
  expect(actual.code).toEqual(expected.code);
  expect(actual.detailedMessage).toEqual(expected.detailedMessage);
  expect(actual.displayMessage).toEqual(expected.displayMessage);
  expect(actual.correlationId).toEqual(expected.correlationId);
  expect(actual.fieldErrors).toEqual(expected.fieldErrors);
}

export function generateRandomString(length: number): string {
  let result = '';
  const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  for (let i = 0; i < length; i++) {
    result += possible.charAt(Math.floor(Math.random() * possible.length));
  }
  return result;
}

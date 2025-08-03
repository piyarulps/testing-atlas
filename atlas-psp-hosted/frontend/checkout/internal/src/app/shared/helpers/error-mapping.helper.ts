import { HostedErrorEntity } from 'hosted-utils';

export type CommunicationError = {
  error?: HostedErrorEntity;
  title?: string;
  message?: string;
  invalidFields?: string[];
  type: ErrorType;
};

export type CommunicationErrorCallback = (communicationError: CommunicationError) => void;

export enum ErrorType {
  Display,
  Callback,
  Fields
}

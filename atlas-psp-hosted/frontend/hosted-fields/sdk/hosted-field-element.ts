import { FieldType } from 'common/field-type';

export class HostedFieldElement {
  isReady = false;

  constructor(public type: FieldType, public element: HTMLIFrameElement) {}
}

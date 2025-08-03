import { FieldType } from 'common/field-type';
import { HostedFieldElement } from 'sdk/hosted-field-element';

export class HostedFieldElementArray {
  private elements = new Array<HostedFieldElement>();

  push(element: HostedFieldElement): void {
    this.elements.push(element);
  }

  findByType(type: FieldType): HostedFieldElement {
    return this.elements.find((x) =>
      x.type === type);
  }

  areAllReady(): boolean {
    return !this.elements.find((fieldElement) =>
      !fieldElement.isReady);
  }

  forEach(callback: (element: HostedFieldElement) => void): void {
    for (const element of this.elements) {
      callback(element);
    }
  }
}

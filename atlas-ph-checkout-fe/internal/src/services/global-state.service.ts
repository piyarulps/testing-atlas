import { Injectable } from '@angular/core';

@Injectable()
export class GlobalStateService {
  private deletedPaymentHandleIds: string[] = [];

  constructor() {}

  setDeletedPaymentHandleIds(deletedPaymentHandleIds: string[]) {
    this.deletedPaymentHandleIds = deletedPaymentHandleIds;
  }

  getDeletedPaymentHandleIds() {
    return [...this.deletedPaymentHandleIds];
  }
}

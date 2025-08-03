import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';
import { Subscription } from 'rxjs';

export interface EventPayload {
  type: string;
  data: EventData;
}

export interface EventData {
  paymentType?: string;
  stage?: string;
  heading?: string;
  message?: any;
  details?: string;
}

export const EVENT_TYPES = {
  AUTH_IN_PROGRESS: 'AUTH_IN_PROGRESS',
  AUTH_SUCCESS: 'AUTH_SUCCESS',
  AUTH_FAILURE: 'AUTH_FAILURE',
  PAYMENT_HANDLE_CREATE_IN_PROGRESS: 'PAYMENT_HANDLE_CREATE_IN_PROGRESS',
  PAYMENT_HANDLE_CREATE_SUCCESS: 'PAYMENT_HANDLE_CREATE_SUCCESS',
  PAYMENT_HANDLE_CREATE_FAILURE: 'PAYMENT_HANDLE_CREATE_FAILURE',
  PAYMENT_HANDLE_EDIT_IN_PROGRESS: 'PAYMENT_HANDLE_EDIT_IN_PROGRESS',
  PAYMENT_HANDLE_EDIT_SUCCESS: 'PAYMENT_HANDLE_EDIT_SUCCESS',
  PAYMENT_HANDLE_EDIT_FAILURE: 'PAYMENT_HANDLE_EDIT_FAILURE',
  SHOW_POPUP_DISPLAY_CONFIRMATION: 'SHOW_POPUP_DISPLAY_CONFIRMATION',
  POPUP_CONFIRMATION_ACTION_OK: 'POPUP_CONFIRMATION_ACTION_OK',
  POPUP_CONFIRMATION_ACTION_CANCEL: 'POPUP_CONFIRMATION_ACTION_CANCEL',
  MANAGE_ADDRESS: 'MANAGE_ADDRESS',
  CLOSE_ADDRESS_SECTION: 'CLOSE_ADDRESS_SECTION',
  SHOW_LOADER: 'SHOW_LOADER',
  HIDE_LOADER: 'HIDE_LOADER',
  SHOW_ALERT: 'SHOW_ALERT',
  HIDE_ALERT: 'HIDE_ALERT',
  PAYMENT_SUCCESS: 'PAYMENT_SUCCESS',
  PAYMENT_HANDLE_EXPIRED: 'PAYMENT_HANDLE_EXPIRED',
  SHOW_SALVAGE_ALERT: 'SHOW_SALVAGE_ALERT',
  PROCEED_WITH_SALVAGE_FLOW: 'PROCEED_WITH_SALVAGE_FLOW',
  IGNORE_SALVAGE_FLOW: 'IGNORE_SALVAGE_FLOW',
  USE_SIGHTLINE_AS_SALVAGE_FLOW: 'USE_SIGHTLINE_AS_SALVAGE_FLOW',
  USE_VIPPREFERRED_AS_SALVAGE_FLOW: 'USE_VIPPREFERRED_AS_SALVAGE_FLOW',
  USE_PAYSAFECASH_AS_SALVAGE_FLOW: 'USE_PAYSAFECASH_AS_SALVAGE_FLOW',
  USE_PAYSAFECARD_AS_SALVAGE_FLOW: 'USE_PAYSAFECARD_AS_SALVAGE_FLOW',
  USE_SKRILL_AS_SALVAGE_FLOW: 'USE_SKRILL_AS_SALVAGE_FLOW',
  USE_INSTANTACH_AS_SALVAGE_FLOW: 'USE_INSTANTACH_AS_SALVAGE_FLOW',
  CHECKOUT_CLOSE: 'CHECKOUT_CLOSE',
  DS: 'DS',
  REDIRECT_LOGIC_IN_PROGRESS: 'REDIRECT_LOGIC_IN_PROGRESS',
  REDIRECT_DONE: 'REDIRECT_DONE'
};

export const STAGES = {
  IN_PROGRESS: 'IN_PROGRESS',
  SUCCESS: 'SUCCESS',
  FAILURE: 'FAILURE'
};

@Injectable()
export class EventService {
  private events: Subject<EventPayload> = new Subject();

  listen(listener: (event: EventPayload) => void): Subscription {
    return this.events.subscribe(listener);
  }

  emit(event: EventPayload) {
    this.events.next(event);
  }

  showSalvageAlert(data: EventData) {
    let resolveFn: any, rejectFn: any;
    const promise = new Promise((resolve, reject) => {
      resolveFn = resolve;
      rejectFn = reject;
    });
    this.emit({
      type: EVENT_TYPES.SHOW_SALVAGE_ALERT,
      data
    });
    const listener = this.listen((event: EventPayload) => {
      if (event.type === EVENT_TYPES.IGNORE_SALVAGE_FLOW) {
        rejectFn(event);
        listener.unsubscribe();
      } else if (event.type === EVENT_TYPES.PROCEED_WITH_SALVAGE_FLOW) {
        resolveFn(event);
        listener.unsubscribe();
      }
    });
    return promise;
  }
}

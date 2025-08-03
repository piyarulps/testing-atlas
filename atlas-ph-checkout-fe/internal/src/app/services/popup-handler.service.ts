import { Injectable } from '@angular/core';

import { EVENT_TYPES, EventPayload, EventService } from './event.service';

@Injectable()
export class PopUpHandlerService {
  private resolveFn: Function = () => {};
  private rejectFn: Function = () => {};

  constructor(private eventService: EventService) {
    this.registerListener();
  }

  private registerListener() {
    this.eventService.listen((event: EventPayload) => {
      if (event.type === EVENT_TYPES.POPUP_CONFIRMATION_ACTION_OK) {
        this.resolveFn(event.data.message);
      } else if (event.type === EVENT_TYPES.POPUP_CONFIRMATION_ACTION_CANCEL) {
        this.rejectFn();
      }
    });
  }

  openPopUp(url: string, paymentType: string) {
    let promise = new Promise((resolve, reject) => {
      this.resolveFn = resolve;
      this.rejectFn = reject;
    });
    let w = window.innerWidth * 0.3;
    // if the window width is too less, paypal window's width must not go lesser than that as it is difficult to scroll.
    if (w < 450) {
      w = 450;
    }
    let h = 600;
    let ih = window.innerHeight;
    // adding extra props for paypal to open as a new window
    let params =
      paymentType === 'PAYPAL'
        ? 'width=' +
          w +
          ', height=' +
          h +
          ', top=' +
          (ih - h) / 2 +
          ', left=' +
          (window.innerWidth - w) / 2
        : null;
    let childWindow = window.open(url, 'redirection window', params);
    if (!childWindow) {
      this.eventService.emit({
        type: EVENT_TYPES.SHOW_POPUP_DISPLAY_CONFIRMATION,
        data: {
          details: url
        }
      });
    } else {
      this.runWithDelay(() => {
        this.resolveFn(childWindow);
      });
    }
    return promise;
  }

  private runWithDelay(func: Function, delay?: number) {
    setTimeout(func, delay);
  }
}

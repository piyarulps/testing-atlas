import { DebugElement } from '@angular/core';

/** Button events to pass to `DebugElement.triggerEventHandler` for RouterLink event handler */
export const ButtonClickEvents = {
  left: { button: 0 },
  right: { button: 2 }
};

/** Simulate element click. Defaults to mouse left-button click event. */
export function click(
  el: DebugElement | HTMLElement,
  eventObj: any = ButtonClickEvents.left
): void {
  if (el instanceof HTMLElement) {
    el.click();
  } else {
    el.triggerEventHandler('click', eventObj);
  }
}

export function keyUp(el: DebugElement, key: string): void {
  let event;
  try {
    event = new KeyboardEvent('keyup', { key: key });
  } catch (e) {
    event = document.createEvent('CustomEvent');
    event.initEvent('keyup', true, false);
  }
  el.nativeElement.dispatchEvent(event);
}

export function enterInput(el: DebugElement, value: string): void {
  el.nativeElement.value = value;
  el.nativeElement.dispatchEvent(new Event('input'));
}

export function selectDropdown(el: DebugElement, value: string): void {
  el.nativeElement.value = value;
  el.nativeElement.dispatchEvent(new Event('change'));
}

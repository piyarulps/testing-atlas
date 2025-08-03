export namespace Key {
  export type Definition = {
    alias: string;
    keyCode: Array<number>;
    value?: string;
  };

  export const BACKSPACE = { alias: 'backspace', keyCode: [8] };
  export const DELETE = { alias: 'delete', keyCode: [46] };
  export const TAB = { alias: 'tab', keyCode: [9] };
  export const ENTER = { alias: 'enter', keyCode: [13] };
  export const SHIFT = { alias: 'shift', keyCode: [16] };
  export const PAGE_UP = { alias: 'pageup', keyCode: [33] };
  export const PAGE_DOWN = { alias: 'pagedown', keyCode: [34] };
  export const END = { alias: 'end', keyCode: [35] };
  export const HOME = { alias: 'home', keyCode: [36] };
  export const LEFT = { alias: 'leftarrow', keyCode: [37] };
  export const UP = { alias: 'uparrow', keyCode: [38] };
  export const RIGHT = { alias: 'rightarrow', keyCode: [39] };
  export const DOWN = { alias: 'downarrow', keyCode: [40] };
  export const INSERT = { alias: 'insert', keyCode: [45] };
  export const F1 = { alias: 'F1', keyCode: [112] };
  export const F2 = { alias: 'F2', keyCode: [113] };
  export const F3 = { alias: 'F3', keyCode: [114] };
  export const F4 = { alias: 'F4', keyCode: [115] };
  export const F5 = { alias: 'F5', keyCode: [116] };
  export const F6 = { alias: 'F6', keyCode: [117] };
  export const F7 = { alias: 'F7', keyCode: [118] };
  export const F8 = { alias: 'F8', keyCode: [119] };
  export const F9 = { alias: 'F9', keyCode: [120] };
  export const F10 = { alias: 'F10', keyCode: [121] };
  export const F11 = { alias: 'F11', keyCode: [122] };
  export const F12 = { alias: 'F12', keyCode: [123] };
  export const SPACE = { alias: 'space', keyCode: [32], value: ' ' };
  export const DASH = { alias: 'dash', keyCode: [109, 173, 189], value: '-' };
  export const SLASH = { alias: 'slash', keyCode: [191], value: '/' };
  export const NUM_0 = { alias: 'zero', keyCode: [48, 96], value: '0' };
  export const NUM_1 = { alias: 'one', keyCode: [49, 97], value: '1' };
  export const NUM_2 = { alias: 'two', keyCode: [50, 98], value: '2' };
  export const NUM_3 = { alias: 'three', keyCode: [51, 99], value: '3' };
  export const NUM_4 = { alias: 'four', keyCode: [52, 100], value: '4' };
  export const NUM_5 = { alias: 'five', keyCode: [53, 101], value: '5' };
  export const NUM_6 = { alias: 'six', keyCode: [54, 102], value: '6' };
  export const NUM_7 = { alias: 'seven', keyCode: [55, 103], value: '7' };
  export const NUM_8 = { alias: 'eight', keyCode: [56, 104], value: '8' };
  export const NUM_9 = { alias: 'nine', keyCode: [57, 105], value: '9' };
  export const X = { alias: 'x', keyCode: [88] };
  export const Y = { alias: 'y', keyCode: [89] };
  export const Z = { alias: 'z', keyCode: [90] };

  const DEAD_KEY_CODE = 229;
  const NULL_KEY_CODE = 0;

  const ALLOWED = [TAB, ENTER, SHIFT, PAGE_UP, PAGE_DOWN, END, HOME, LEFT, UP, RIGHT, DOWN, INSERT,
    DELETE, BACKSPACE, F1, F2, F3, F4, F5, F6, F7, F8, F9, F10, F11, F12, NUM_0, NUM_1, NUM_2,
    NUM_3, NUM_4, NUM_5, NUM_6, NUM_7, NUM_8, NUM_9, X, Y, Z];

  export function getKeySet(...extra: Array<Definition>): Array<Definition> {
    const keySet = new Array<Definition>();
    ALLOWED.forEach((key) =>
      keySet.push(key));
    extra.forEach((key) =>
      keySet.push(key));
    return keySet;
  }

  export function find(keyCode: number, keys: Array<Definition>): Definition {
    return keys.find((key) =>
      key.keyCode.indexOf(keyCode) !== -1);
  }

  export function isModifier(event: KeyboardEvent): boolean {
    return event.ctrlKey || event.altKey || event.metaKey;
  }

  export function isMobileDeviceKey(event: KeyboardEvent): boolean {
    const keyCode = event.keyCode || event.which;
    return keyCode === DEAD_KEY_CODE || keyCode === NULL_KEY_CODE;
  }
}

export namespace InputField {
  export type Range = {
    begin: number;
    end: number;
    length: number;
  };

  export function getFirstInputElement(): HTMLInputElement {
    return document.getElementsByTagName('input')[0];
  }

  export function getNextChar(inputField: HTMLInputElement): string {
    const range = getSelectionRange(inputField);
    return inputField.value[range.end];
  }

  export function getPrevChar(inputField: HTMLInputElement): string {
    const range = getSelectionRange(inputField);
    return inputField.value[range.begin - 1];
  }

  export function getSelectionRange(el: HTMLInputElement): Range {
    if (typeof el.selectionStart === 'number') {
      return createRange(el.selectionStart, el.selectionEnd);
    }
    const range = (document as any).selection.createRange();
    if (range && range.parentElement() === el) {
      const inputRange = (el as any).createTextRange();
      const endRange = (el as any).createTextRange();
      const { length } = el.value;
      inputRange.moveToBookmark(range.getBookmark());
      endRange.collapse(false);
      if (inputRange.compareEndPoints('StartToEnd', endRange) > -1) {
        return createRange(length, length);
      }
      return createRange(-inputRange.moveStart('character', -length), -inputRange.moveEnd('character', -length));
    }
    return createRange(el.value.length, el.value.length);
  }

  export function setValue(el: HTMLInputElement, value: string, offset?: number): void {
    const selection = getSelectionRange(el);
    el.value = value;
    if (offset !== undefined) {
      moveCursor(el, selection.begin + offset);
    }
  }

  export function moveCursor(inputField: HTMLInputElement, position: number): void {
    if (inputField.setSelectionRange) {
      inputField.setSelectionRange(position, position);
    } else if ((inputField as any).createTextRange) {
      const range = (inputField as any).createTextRange();
      range.collapse(true);
      range.moveEnd('character', position);
      range.moveStart('character', position);
      range.select();
    }
  }

  export function getClip(evt: UIEvent): string {
    if ((evt as any).clipboardData) {
      return (evt as any).clipboardData.getData('Text');
    }
    if ((window as any).clipboardData) {
      return (window as any).clipboardData.getData('Text');
    }
  }

  export function addEventListener(element: HTMLInputElement, event: string, handler: (ev: UIEvent) => any): any {
    return element.addEventListener
      ? element.addEventListener(event, handler, false)
      : (element as any).attachEvent(`on${event}`, handler);
  }

  export function preventDefault(event: Event): void {
    if (event.preventDefault) {
      event.preventDefault();
    } else {
      event.returnValue = false;
    }
  }

  export function isAutofill(event: Event): boolean {
    return (isAutofillFromChromeSafari(event) || isAutofillFromFirefox(event)) && !isMicrosoftBrowser();
  }

  export function isMicrosoftBrowser(): boolean {
    return isIE() || /Edge/.test(navigator.userAgent);
  }

  export function isIE(): boolean {
    return (document as any).documentMode;
  }

  function isAutofillFromChromeSafari(event: Event): boolean {
    return (event as any).which === undefined;
  }

  function isAutofillFromFirefox(event: Event): boolean {
    return (event as any).inputType === 'insertReplacementText';
  }

  function createRange(begin: number, end: number): Range {
    return { begin, end, length: end - begin };
  }
}

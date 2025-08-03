declare let paysafe: any;

const UUID_LENGTH = 36;

export function waitForPatterns(limit: number, currentExecution: number, callback: Function): void {
  setTimeout(() => {
    if (paysafe.cardValidationPatterns || limit === currentExecution) {
      callback();
    } else {
      waitForPatterns(limit, ++currentExecution, callback);
    }
  }, 50);
}

export function createContainer(attributeName: string, attributeValue: string): HTMLDivElement {
  const div = document.createElement('div');
  div.setAttribute(attributeName, attributeValue);
  document.body.appendChild(div);
  return div;
}

export function removeContainers(...containers: HTMLDivElement[]): void {
  if (containers.length === 0) {
    containers = Array.prototype.slice.call(document.getElementsByTagName('div'));
  }

  for (const container of containers) {
    container.parentElement.removeChild(container);
  }
}

export function getContainerInput(container: HTMLDivElement): HTMLInputElement {
  const iframe = getIframe(container);
  const input = iframe.getElementsByTagName('input')[0];
  expect(input).toBeDefined();
  return input;
}

export function getContainerSpan(container: HTMLDivElement): HTMLSpanElement {
  const iframe = getIframe(container);
  const input = iframe.getElementsByTagName('span')[0];
  expect(input).toBeDefined();
  return input;
}

export function getContainerBySelector(container: HTMLDivElement, selector: string): Element {
  const iframe = getIframe(container);
  const element = iframe.querySelector(selector);
  expect(element).toBeDefined();
  return element;
}

export function getContainerHiddenInput(container: HTMLDivElement): HTMLInputElement {
  const iframe = getIframe(container);
  const input = iframe.getElementsByTagName('input')[1];
  expect(input).toBeDefined();
  return input;
}

export function matchError(
  actualError: any,
  code: string,
  detailedMessage: string,
  displayMessage = `There was an error (${code}), please contact our support.`,
): void {
  if (actualError) {
    expect(actualError.code).toEqual(code);
    expect(actualError.detailedMessage).toEqual(detailedMessage);
    expect(actualError.displayMessage).toEqual(displayMessage);
    expect(actualError.correlationId.length).toEqual(UUID_LENGTH);
    expect(actualError.fieldErrors).toBeUndefined();
  } else {
    fail('Error is null');
  }
}

export function matchInvalidFieldsError(actualError: any, fieldErrors: { field: string; message: string }[]): void {
  if (actualError) {
    const fields = fieldErrors.map((fieldError) =>
      fieldError.field).toString();
    const message = `Invalid fields: ${fields}.`;
    expect(actualError.code).toEqual('9003');
    expect(actualError.detailedMessage).toEqual(message);
    expect(actualError.displayMessage).toEqual(message);
    expect(actualError.correlationId.length).toEqual(UUID_LENGTH);
    expect(actualError.fieldErrors).toBeDefined();
    expect(actualError.fieldErrors.length).toBe(fieldErrors.length);
    fieldErrors.forEach((fieldError, index) => {
      const actualFieldError = actualError.fieldErrors[index];
      expect(actualFieldError).toBeDefined();
      expect(actualFieldError.field).toBe(fieldError.field);
      expect(actualFieldError.message).toBe(fieldError.message);
    });
  } else {
    fail('Error is null');
  }
}

export function dispatchKeypressEvent(input: HTMLInputElement, key: string): void {
  dispatchKeyboardEvent(input, 'keypress', key.charCodeAt(0));
}

export function dispatchKeyupEvent(document: Document, keyCode: number): void {
  dispatchKeyboardEvent(document, 'keyup', keyCode);
}

export function dispatchInputEvent(input: HTMLInputElement, which: number): void {
  if (input.dispatchEvent) {
    const event = document.createEvent('Event');
    (event as any).which = which;
    event.initEvent('input', true, true);
    input.dispatchEvent(event);
  } else if ((input as any).fireEvent && (document as any).createEventObject) {
    const event = (document as any).createEventObject();
    event.which = which;
    (input as any).fireEvent('oninput', event);
  } else {
    fail('Unable to dispatch event');
  }
}

export function deleteAll(input: HTMLInputElement): void {
  select(input, 0, input.value.length);
  dispatchDelete(input);
}

export function dispatchBackspace(input: HTMLInputElement): void {
  dispatchKeyboardEvent(input, 'keydown', 8);
}

export function dispatchDelete(input: HTMLInputElement): void {
  dispatchKeyboardEvent(input, 'keydown', 46);
}

export function dispatchEnter(input: HTMLInputElement): void {
  dispatchKeyboardEvent(input, 'keydown', 13);
}

export function enterInputValue(input: HTMLInputElement, value: string): void {
  for (let i = 0; i < value.length; ++i) {
    const key = value.charAt(i);
    dispatchKeypressEvent(input, key);
  }
}

export function moveCursor(inputField: HTMLInputElement, position: number): void {
  const end = inputField.setSelectionRange ? position : 0;
  select(inputField, position, end);
}

export type Range = {
  begin: number;
  end: number;
};

export function getSelectionRange(el: HTMLInputElement): Range {
  if (el.selectionStart) {
    return { begin: el.selectionStart, end: el.selectionEnd };
  }
  const range = (document as any).selection.createRange();
  if (range && range.parentElement() === el) {
    const inputRange = (el as any).createTextRange();
    const endRange = (el as any).createTextRange();
    const { length } = el.value;
    inputRange.moveToBookmark(range.getBookmark());
    endRange.collapse(false);
    if (inputRange.compareEndPoints('StartToEnd', endRange) > -1) {
      return { begin: length, end: length };
    }
    return { begin: -inputRange.moveStart('character', -length), end: -inputRange.moveEnd('character', -length) };
  }
  fail("Can't resolve selection");
}

export type ProxyListener = {
  listener: (eventInstance: any, event: any) => void;
  callback: (eventInstance: any, event: any) => void;
};

export function createProxyListener(): ProxyListener {
  const proxyListener: ProxyListener = {
    listener: undefined,
    callback: (eventInstance: any, event: any): void => {
      if (proxyListener.listener) {
        proxyListener.listener(eventInstance, event);
      }
    },
  };
  return proxyListener;
}

export function emptyInput(input: HTMLInputElement, eventProxy: ProxyListener, callback: Function): void {
  if (input.value.length > 0) {
    eventProxy.listener = (): void => {
      eventProxy.listener = undefined;
      callback();
    };
    deleteAll(input);
  } else {
    callback();
  }
}

export function getElementStyle(el: HTMLElement): CSSStyleDeclaration {
  if (window.getComputedStyle) {
    return window.getComputedStyle(el);
  }
  if ((el as any).currentStyle) {
    return (el as any).currentStyle as CSSStyleDeclaration;
  }
  fail("Can't obtain element styles");
}

export function select(input: HTMLInputElement, start: number, end: number): void {
  if (input.setSelectionRange) {
    input.setSelectionRange(start, end);
  } else if ((input as any).createTextRange) {
    const range = (input as any).createTextRange();
    range.collapse(true);
    range.moveStart('character', start);
    range.moveEnd('character', end);
    range.select();
  } else {
    fail('Unable to select input');
  }
}

export function dispatchEvent(element: HTMLElement, eventType: string): boolean {
  try {
    let event: Event;
    if (typeof FocusEvent === 'function') {
      event = new FocusEvent(eventType, {
        view: element.ownerDocument
          ? element.ownerDocument.defaultView || (element.ownerDocument as any).parentWindow
          : window,
        bubbles: true,
        cancelable: true,
      });
    } else {
      event = document.createEvent('Event');
      event.initEvent(eventType, true, true);
    }
    return element.dispatchEvent(event);
  } catch (e) {
    console.log('Could not send event');
    return false;
  }
}

function dispatchKeyboardEvent(element: HTMLElement | Document, type: string, keyCode: number): void {
  if (element.dispatchEvent) {
    const event = document.createEvent('Event') as KeyboardEvent;
    (event as any).keyCode = keyCode;
    event.initEvent(type, true, true);
    element.dispatchEvent(event);
  } else if ((element as any).fireEvent && (document as any).createEventObject) {
    const event = (document as any).createEventObject();
    event.which = keyCode;
    (element as any).fireEvent(`on${type}`, event);
  } else {
    fail('Unable to dispatch event');
  }
}

function getIframe(container: HTMLDivElement): Document {
  const iframe = container.getElementsByTagName('iframe')[0];
  expect(iframe).toBeDefined();
  try {
    return iframe.contentDocument;
  } catch (e) {
    return iframe.contentWindow.document;
  }
}

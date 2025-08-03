import { UnhandledError } from './exchange-models';

export function generateGUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Loads external JS file
 * @param filename the name of the script file which should be imported
 */
export function loadJsFile(filename: string, validateIfLoaded?: Function): Promise<HTMLScriptElement> {
  return new Promise<HTMLScriptElement>((resolve, reject) => {
    let script: HTMLScriptElement = document.querySelector(`script[src="${filename}"]`);
    const head: HTMLHeadElement = document.getElementsByTagName('head')[0];

    if (!script) {
      // Create a new script element
      script = document.createElement('script');
      script.src = filename;

      // Inject the script into the DOM
      head.insertAdjacentElement('afterbegin', script);
    } else if (!validateIfLoaded || validateIfLoaded()) {
      return resolve(script);
    }

    script.onerror = (e): any => {
      // Unable to load script
      head.removeChild(script);
      return reject(e);
    };

    script.onload = (): any =>
      resolve(script);
  });
}

export function catchUnexpectedError(
  apiIdentifier: string,
  callback: (_: UnhandledError) => void,
  curWindow?: Window,
): void {
  curWindow = curWindow || window;
  curWindow.onerror = (message: string, source: string, lineno: number, colno: number, error: any): boolean => {
    if (source && source.indexOf(apiIdentifier) > -1) {
      const prettyError: UnhandledError
        = typeof error === 'object'
          ? {
            message: error.message,
            errorType: 'ERROR',
            stack: error.stack,
          }
          : {
            message: error || message,
            errorType: 'ERROR',
            source,
            lineNo: lineno,
            colNo: colno,
          };
      callback(prettyError);
    }
    return false;
  };

  curWindow.addEventListener(
    'unhandledrejection',
    (event: any): void => {
      const stackTrace: string = event.reason && event.reason.stack;
      // If root cause comes from paysafe checkout
      if (event.promise && stackTrace && stackTrace.split(/\r?\n/)[1].indexOf(apiIdentifier) > -1) {
        const prettyError: UnhandledError = {
          message: event.reason.message,
          errorType: 'PROMISE_REJECTION',
          stack: event.reason.stack,
        };
        callback(prettyError);
      }
    },
    false,
  );
}

export const PAYSAFE_JS = 'paysafe.js';
export const PAYSAFE_CHECKOUT = 'paysafe.checkout';
export const PAYSAFE_REQUEST = 'paysafe.request';

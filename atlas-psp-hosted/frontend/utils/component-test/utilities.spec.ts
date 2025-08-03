import { UnhandledError } from 'component-lib/exchange-models';
import { catchUnexpectedError, loadJsFile } from 'component-lib/utilities';

describe('Utilities.', () => {
  describe('loadJsFile.', () => {
    const scriptDestination = '/threedsecure/js/latest/paysafe.threedsecure.min.js';
    const unknownScript = 'unknown';

    beforeEach(() => {
      if (/iPad|iPhone|iPod/.test(navigator.userAgent)) {
        document.documentElement.innerHTML = '';
      } else {
        document.body.innerHTML = '';
      }
    });

    it('Successfully load.', (done: DoneFn) => {
      loadJsFile(scriptDestination)
        .then((preloadedScript) => {
          expect(preloadedScript.src).toContain(scriptDestination);
          done();
        })
        .catch((error) => {
          done.fail(`Error while loading script file:${error}`);
        });
    });

    it('Successfully return script when preloaded.', (done: DoneFn) => {
      loadJsFile(scriptDestination)
        .then((preloadedScript) => {
          expect(preloadedScript.src).toContain(scriptDestination);
          loadJsFile(scriptDestination).then((script) => {
            expect(script.src).toContain(scriptDestination);
            const scripts: NodeListOf<Element> = document.querySelectorAll(`script[src="${scriptDestination}"]`);
            expect(scripts.length).toBe(1);
            done();
          });
        })
        .catch((error) => {
          done.fail(`Error while loading script file:${error}`);
        });
    });

    it('Successfully return script when preloaded with validation function.', (done: DoneFn) => {
      loadJsFile(scriptDestination)
        .then((preloadedScript) => {
          expect(preloadedScript.src).toContain(scriptDestination);
          loadJsFile(scriptDestination, () =>
            true).then((script) => {
            expect(script.src).toContain(scriptDestination);
            const scripts: NodeListOf<Element> = document.querySelectorAll(`script[src="${scriptDestination}"]`);
            expect(scripts.length).toBe(1);
            done();
          });
        })
        .catch((error) => {
          done.fail(`Error while loading script file:${error}`);
        });
    });

    it('Wait for script loading when validation function returns false.', (done: DoneFn) => {
      loadJsFile(scriptDestination)
        .then((preloadedScript) => {
          expect(preloadedScript.src).toContain(scriptDestination);
          loadJsFile(scriptDestination, () =>
            false).then((script) => {
            expect(script.src).toContain(scriptDestination);
            const scripts: NodeListOf<Element> = document.querySelectorAll(`script[src="${scriptDestination}"]`);
            expect(scripts.length).toBe(1);
          });
          done();
        })
        .catch((error) => {
          done.fail(`Error while loading script file:${error}`);
        });
    });

    it('Not existing script fails and should delete the created script', (done: DoneFn) => {
      loadJsFile(unknownScript)
        .then(() => {
          done.fail('Script loading must fail.');
        })
        .catch((error) => {
          expect(error).toBeDefined();
          expect(error.target).toBeDefined();
          expect(document.querySelectorAll(`script[src="${unknownScript}"]`).length).toBe(0);
          done();
        });
    });

    it('Not existing script fails, second try to load the same not existing should fail', (done: DoneFn) => {
      loadJsFile(unknownScript)
        .then(() => {
          done.fail('First loadJsFileInvoke - script loading must fail.');
        })
        .catch(() => {
          loadJsFile(unknownScript)
            .then(() => {
              done.fail('Second loadJsFileInvoke - script loading must fail.');
            })
            .catch((secondError) => {
              expect(secondError).toBeDefined();
              expect(secondError.target).toBeDefined();
              expect(document.querySelectorAll(`script[src="${unknownScript}"]`).length).toBe(0);
              done();
            });
        });
    });
  });

  describe('catchUnexpectedError', () => {
    let windowAddEventListenerSpy: jasmine.Spy;

    beforeEach(() => {
      windowAddEventListenerSpy = spyOn(window, 'addEventListener');
      windowAddEventListenerSpy.and.callThrough();
    });

    afterEach(() => {
      if (windowAddEventListenerSpy.calls) {
        const calls = windowAddEventListenerSpy.calls.allArgs();
        window.removeEventListener('unhandledrejection', calls[0][1]);
      }
    });

    it('should invoke callback when error without source, col and line if error has stacktrace.', (done: DoneFn) => {
      const e = new Error('err');
      e.stack = `Error: promise-err
      at Module.w (paysafe.checkout.min.js:formatted:3419)
      at setupCheckout (demo.js:146)
      at HTMLButtonElement.onclick (index.html:49)`;
      const source = `${document.location.toString()}/paysafe.checkout.min.js`;

      catchUnexpectedError('paysafe.checkout.min.js', (error: UnhandledError) => {
        expect(error.message).toBe('err');
        expect(error.errorType).toBe('ERROR');
        expect(error.source).toBeUndefined();
        expect(error.lineNo).toBeUndefined();
        expect(error.colNo).toBeUndefined();
        expect(error.stack.slice(10)).toBe(e.stack.toString().slice(10));
        done();
      });

      window.onerror.call(window, 'Uncaught Error: err', source, 12, 13, e);
    });

    it('should invoke callback when error with source, col and line no if error does not have.', (done: DoneFn) => {
      const source = `${document.location.toString()}/paysafe.checkout.min.js`;
      catchUnexpectedError('paysafe.checkout.min.js', (error: UnhandledError) => {
        expect(error.message).toBe('no content');
        expect(error.errorType).toBe('ERROR');
        expect(error.source).toBe(`${document.location.toString()}/paysafe.checkout.min.js`);
        expect(error.lineNo).toBe(12);
        expect(error.colNo).toBe(13);
        expect(error.stack).toBeUndefined();
        done();
      });

      window.onerror.call(window, 'Uncaught Error: no content', source, 12, 13, 'no content');
    });

    it('should NOT invoke callback when error when error comes from merchant site.', (done: DoneFn) => {
      const e = new Error('merchant-err');
      const source = document.location.toString();

      catchUnexpectedError('paysafe.checkout.min.js', () => {
        fail('callback should not be invoked');
      });

      window.onerror.call(window, 'Uncaught Error: merchant-err', source, 12, 13, e);
      done();
    });

    it('should invoke callback when unhandled promise rejection is within paysafe Checkout.', (done: DoneFn) => {
      const err = {
        message: 'promise-err',
        stack: `Error: promise-err
        at Module.w (paysafe.checkout.min.js:formatted:3419)
        at setupCheckout (demo.js:146)
        at HTMLButtonElement.onclick (index.html:49)`,
      };
      catchUnexpectedError('paysafe.checkout.min.js', (error: UnhandledError) => {
        expect(error.message).toBe('promise-err');
        expect(error.errorType).toBe('PROMISE_REJECTION');
        expect(error.stack).toBe(err.stack);
        done();
      });

      Promise.reject(err);
    });

    it('should NOT invoke callback when unhandled promise rejection is in merchant site.', (done: DoneFn) => {
      const err = {
        message: 'merchant-err',
        stack: `Error: merchant-err
        at resultCallback (http://127.0.0.1:3000/demo/dev/demo.js:150:18)
        at i (http://127.0.0.1:3000/dist/paysafe.checkout.min.js:1:82348)`,
      };
      catchUnexpectedError('paysafe.checkout.min.js', () => {
        fail('callback should not be invoked');
      });

      Promise.reject(err);

      window.addEventListener('unhandledrejection', (): void => {
        done();
      });
    });
  });
});

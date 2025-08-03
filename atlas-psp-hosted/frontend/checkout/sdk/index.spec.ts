import * as CheckoutInstance from 'sdk/checkout-instance';
import * as CheckoutUtil from 'common/utilities';
import * as Util from 'hosted-utils';
import * as Validation from 'sdk/validation';
import { IFrameElement } from 'sdk/iframe-element';
import { setup } from 'sdk/index';
import { Checkout, SetupOptions, TokenizationResult } from 'sdk/public-api';

const API_KEY = 'OT-Setup-Test-Key';
const INSTANCE_ID = 'OT-Intance-Id';
const LOG_DETAILS: Util.LogDetails = {
  environmentUrl: 'test.com',
  clientInfo: {
    correlationId: INSTANCE_ID,
    apiKey: API_KEY,
    version: '1.0.0',
    appName: 'paysafe.checkout',
  },
};

const noop: any = (): void => { /** Empty Function */ };

describe('[UNIT TEST] Paysafe checkout SDK.', () => {
  it('should have a setup function', () => {
    expect(typeof setup).toBe('function');
  });

  describe('[METHOD] setup.', () => {
    let isFunctionSpy: jasmine.Spy;
    let validateSetupSpy: jasmine.Spy;
    let validateCallbacksSpy: jasmine.Spy;
    let handleLifecycleSpy: jasmine.Spy;
    let loggerLogSpy: jasmine.Spy;

    let options: SetupOptions;

    beforeEach(() => {
      isFunctionSpy = spyOn(Util.BasicValidation, 'isFunction').and.callThrough();
      validateSetupSpy = spyOn(Validation, 'validateSetup').and.stub();
      validateCallbacksSpy = spyOn(Validation, 'validateCallbacks').and.stub();
      handleLifecycleSpy = spyOn(CheckoutInstance, 'handleLifecycle').and.stub();
      spyOn(Util, 'generateGUID').and.returnValue(INSTANCE_ID);
      loggerLogSpy = spyOn(Util.Logger, 'log').and.stub();
      spyOn(CheckoutUtil, 'constructLogDetails').and.returnValue(LOG_DETAILS);

      options = {
        amount: 500,
        currency: 'USD',
        companyName: 'Heavy Metal Ltd.',
      };
    });

    afterEach(() => {
      document.body.innerHTML = '';
    });

    it('should throw error for too few arguments', () => {
      const setupFn: Function = setup;
      try {
        setupFn(1, 2);
        fail('Error expected');
      } catch (error) {
        matchErrorResponse(error, Util.HostedError.createInvalidNumberOfArgumentsError(INSTANCE_ID));
      }
    });

    it('should throw error for too many arguments', () => {
      const setupFn: Function = setup as Function;
      try {
        setupFn(1, 2, 3, 4, 5, 6);
        fail('Error expected');
      } catch (error) {
        matchErrorResponse(error, Util.HostedError.createInvalidNumberOfArgumentsError(INSTANCE_ID));
      }
    });

    it('should throw error for invalid callback', () => {
      const RESULT_CALLBACK: any = 472362356;
      validateCallbacksSpy.and.callThrough();

      try {
        setup(API_KEY, options, RESULT_CALLBACK);
        fail('Error expected');
      } catch (error) {
        matchErrorResponse(error, Util.HostedError.createInvalidCallbackError(INSTANCE_ID));
      }
      expect(isFunctionSpy).toHaveBeenCalledWith(RESULT_CALLBACK);
    });

    it('should delegate validation', () => {
      setup(
        API_KEY,
        options,
        noop,
        noop,
        noop,
      );

      expect(validateSetupSpy).toHaveBeenCalledWith(API_KEY, options);
      expect(validateCallbacksSpy).toHaveBeenCalledWith(INSTANCE_ID, jasmine.objectContaining(({
        resultCallback: jasmine.any(Function),
        closeCallback: jasmine.any(Function),
        modifySavedCardCallback: jasmine.any(Function),
      })));
    });

    it('should provide hosted errors to result callback', (done: DoneFn) => {
      validateSetupSpy.and.callFake(() => {
        throw Util.HostedError.createInvalidApiKeyError();
      });

      setup(API_KEY, options, (instance: Checkout, error: Util.HostedErrorEntity, result: TokenizationResult) => {
        expect(instance).toBeNull();
        expect(result).toBeNull();
        matchErrorResponse(error, Util.HostedError.createInvalidApiKeyError());
        done();
      });
    });

    it('should translate unhandled errors to result callback', (done: DoneFn) => {
      const errorType = 'Type error';
      validateSetupSpy.and.throwError(errorType);

      setup(API_KEY, options, (instance: Checkout, error: Util.HostedErrorEntity, result: TokenizationResult) => {
        expect(instance).toBeNull();
        expect(result).toBeNull();
        expect(loggerLogSpy).toHaveBeenCalledWith(
          new Util.LogMessageEntity(Util.LogType.ERROR, `Unhandled error occurred.Error: ${errorType}`),
          LOG_DETAILS,
        );
        matchErrorResponse(error, Util.HostedError.createUnhandledErrorError());
        done();
      });
    });

    it('should call IFrameElement.create', () => {
      const iframeElementCreate: jasmine.Spy = spyOn(IFrameElement, 'create');

      setup(API_KEY, options, noop);

      expect(iframeElementCreate).toHaveBeenCalledWith('https://hosted.paysafe.com/');
    });

    it('should delegate drop in lifecycle to checkout instance handler', () => {
      const iframeElementCreate: jasmine.Spy = spyOn(IFrameElement, 'create');
      const iframeElement: any = {};
      iframeElementCreate.and.returnValue(iframeElement);

      setup(
        API_KEY,
        options,
        noop,
        noop,
        noop,
      );

      expect(handleLifecycleSpy).toHaveBeenCalledWith(
        iframeElement,
        INSTANCE_ID,
        API_KEY,
        options,
        jasmine.objectContaining(({
          resultCallback: jasmine.any(Function),
          closeCallback: jasmine.any(Function),
          modifySavedCardCallback: jasmine.any(Function),
        })),
      );
    });

    it('should log checkout setup invocation converson message', () => {
      setup(
        API_KEY,
        options,
        noop,
        noop,
      );

      expect(loggerLogSpy).toHaveBeenCalledWith(
        new Util.LogMessageEntity(Util.LogType.CONVERSION, 'Invocation of paysafe checkout setup.'),
        LOG_DETAILS,
      );
    });

    it('should log checkout initialization conversion message', () => {
      setup(
        API_KEY,
        options,
        noop,
        noop,
      );

      const loggerLogSpyCallArgs: any[] = loggerLogSpy.calls.mostRecent().args;
      expect(loggerLogSpyCallArgs[0]).toEqual(
        new Util.LogMessageEntity(Util.LogType.CONVERSION, 'Checkout iframe initialized.'),
      );
      expect(loggerLogSpyCallArgs[1]).toEqual(LOG_DETAILS);
    });

    it('should log unexpected error without source, col and line no if error has stacktrace.', () => {
      spyOn(Util, 'catchUnexpectedError').and.callThrough();
      validateSetupSpy.and.callFake(() => {
        throw Util.HostedError.createInvalidApiKeyError();
      });
      try {
        setup(
          API_KEY,
          options,
          () => {
            throw new Error('err');
          },
          noop,
        );
        fail('Expected exception');
      } catch (e) {
        const source = `${document.location.toString()}/paysafe.checkout.min.js`;
        window.onerror.call(window, 'Uncaught Error: err', source, 12, 13, e);

        const logMessageEntity: Util.LogMessageEntity = loggerLogSpy.calls.mostRecent().args[0];
        expect(logMessageEntity.type).toBe(Util.LogType.CONVERSION);

        const error: any = logMessageEntity.message;
        expect(error.message).toBe('err');
        expect(error.errorType).toBe('ERROR');
        expect(error.source).toBeUndefined();
        expect(error.lineNo).toBeUndefined();
        expect(error.colNo).toBeUndefined();
        expect(error.stack.slice(10)).toBe(e.stack.toString().slice(10));
      }
    });

    function matchErrorResponse(actual: any, expected: any): void {
      expect(actual.code).toEqual(expected.code);
      expect(actual.detailedMessage).toEqual(expected.detailedMessage);
      expect(actual.displayMessage).toEqual(expected.displayMessage);
      expect(actual.correlationId).toEqual(INSTANCE_ID);
    }
  });
});

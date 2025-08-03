import * as CheckoutUtil from "../common/utilities";
import * as Util from "../utils";
import * as CheckoutInstance from "./checkout-instance";
import { IFrameElement } from "./iframe-element";
import { setup } from "./index";
import { Checkout, SetupOptions, TokenizationResult } from "./public-api";
import * as Validation from "./validation";

const API_KEY = "OT-Setup-Test-Key";
const INSTANCE_ID = "OT-Intance-Id";
const LOG_DETAILS: Util.LogDetails = {
  environmentUrl: "test.com",
  clientInfo: {
    correlationId: INSTANCE_ID,
    apiKey: API_KEY,
    version: "1.0.0",
    appName: "atlas.checkout"
  }
};

describe("Atlas checkout SDK", () => {

  it("should have a setup function", () => {
    expect(typeof setup).toBe("function");
  });

  describe("setup function", () => {

    let isFunctionSpy: jasmine.Spy;
    let validateSetupSpy: jasmine.Spy;
    let handleLifecycleSpy: jasmine.Spy;
    let loggerLogSpy: jasmine.Spy;

    let options: SetupOptions;

    beforeEach(() => {
      isFunctionSpy = spyOn(Util.BasicValidation, "isFunction").and.callThrough();
      validateSetupSpy = spyOn(Validation, "validateSetup").and.stub();
      handleLifecycleSpy = spyOn(CheckoutInstance, "handleLifecycle").and.stub();
      spyOn(Util, "generateGUID").and.returnValue(INSTANCE_ID);
      loggerLogSpy = spyOn(Util.Logger, "log").and.stub();
      spyOn(CheckoutUtil, "constructLogDetails").and.returnValue(LOG_DETAILS);

      options = {
        amount: 500,
        currency: "USD",
        skin: "default",
        merchantRefNum: "11345561122334222",
        billingAddress: {
          street: "street",
          city: "city",
          state: "state",
          country: "country",
          zip: "12345"
        },
        customer: {
          firstName: "firstName",
          lastName: "lastName",
          email: "email"
        }
      };
    });

    afterEach(() => {
      document.body.innerHTML = "";
    });

    it("should throw error for too few arguments", () => {
      let setupFn = <Function>setup;
      try {
        setupFn(1, 2);
        fail("Error expected");
      } catch (error) {
        matchErrorResponse(error, Util.HostedError.createInvalidNumberOfArgumentsError(INSTANCE_ID));
      }
    });

    it("should throw error for too many arguments", () => {
      let setupFn = <Function>setup;
      try {
        setupFn(1, 2, 3, 4, 5);
        fail("Error expected");
      } catch (error) {
        matchErrorResponse(error, Util.HostedError.createInvalidNumberOfArgumentsError(INSTANCE_ID));
      }
    });

    it("should throw error for invalid callback", () => {
      const RESULT_CALLBACK = <any>472362356;
      try {
        setup(API_KEY, options, RESULT_CALLBACK);
        fail("Error expected");
      } catch (error) {
        matchErrorResponse(error, Util.HostedError.createInvalidCallbackError(INSTANCE_ID));
      }
      expect(isFunctionSpy).toHaveBeenCalledWith(RESULT_CALLBACK);
    });

    it("should delegate validation", () => {
      setup(API_KEY, options, () => {}, () => {});

      expect(validateSetupSpy).toHaveBeenCalledWith(API_KEY, options, jasmine.any(Function));
    });

    it("should provide hosted errors to result callback", (done: DoneFn) => {
      validateSetupSpy.and.callFake(() => { throw Util.HostedError.createInvalidApiKeyError(); });

      setup(API_KEY, options, (instance: Checkout, error: Util.HostedErrorEntity, result: TokenizationResult) => {
        expect(instance).toBeNull();
        expect(result).toBeNull();
        matchErrorResponse(error, Util.HostedError.createInvalidApiKeyError());
        done();
      });
    });

    it("should translate unhandled errors to result callback", (done: DoneFn) => {
      let errorType = "Type error";
      validateSetupSpy.and.throwError(errorType);

      setup(API_KEY, options, (instance: Checkout, error: Util.HostedErrorEntity, result: TokenizationResult) => {
        expect(instance).toBeNull();
        expect(result).toBeNull();
        expect(loggerLogSpy).toHaveBeenCalledWith(
          new Util.LogMessageEntity(Util.LogType.ERROR, `Unhandled error occurred. Error: ${errorType}`
          , {}), LOG_DETAILS);
        matchErrorResponse(error, Util.HostedError.createUnhandledErrorError());
        done();
      });
    });

    it("should call IFrameElement.create", () => {
      let iframeElementCreate = spyOn(IFrameElement, "create");

      setup(API_KEY, options, () => {});

      expect(iframeElementCreate).toHaveBeenCalledWith("https://hosted.atlas.com/", "default");
    });

    it("should delegate drop in lifecycle to checkout instance handler", () => {
      let iframeElementCreate = spyOn(IFrameElement, "create");
      let iframeElement = {};
      iframeElementCreate.and.returnValue(iframeElement);

      setup(API_KEY, options, () => {}, () => {});

      expect(handleLifecycleSpy)
        .toHaveBeenCalledWith(iframeElement, INSTANCE_ID, API_KEY, options,
                              jasmine.any(Function), jasmine.any(Function));
    });

    it("should log checkout setup invocation converson message", () => {
      setup(API_KEY, options, () => {}, () => {});

      expect(loggerLogSpy).toHaveBeenCalledWith(
        new Util.LogMessageEntity(Util.LogType.CONVERSION, "Invocation of atlas checkout setup.", {}), LOG_DETAILS);
    });

    it("should log checkout initialization conversion message", () => {
      setup(API_KEY, options, () => {}, () => {});

      let loggerLogSpyCallArgs = loggerLogSpy.calls.mostRecent().args;
      expect(loggerLogSpyCallArgs[0]).toEqual(
        new Util.LogMessageEntity(Util.LogType.CONVERSION, "Checkout iframe initialized.", {}));
      expect(loggerLogSpyCallArgs[1]).toEqual(LOG_DETAILS);
    });

    function matchErrorResponse(actual: any, expected: any) {
      expect(actual.code).toEqual(expected.code);
      expect(actual.detailedMessage).toEqual(expected.detailedMessage);
      expect(actual.displayMessage).toEqual(expected.displayMessage);
      expect(actual.correlationId).toEqual(INSTANCE_ID);
    }
  });
});

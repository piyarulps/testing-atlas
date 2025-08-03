import * as CssSanitizer from 'internal/css-sanitizer';
import * as Utilities from 'common/utilities';
import * as Utils from 'hosted-utils';
import { accessibilityHelper } from 'internal/accessibility-helper';
import { autofillHandler } from 'internal/autofill-handler';
import { ConfigurationMessage } from 'common/messages/configuration';
import { DeviceFingerprinting } from 'internal/threat-metrix/device-fingerprinting-setup';
import { eventHelper } from 'internal/event-helper';
import { fieldInfo } from 'internal/field-info';
import { FieldType } from 'common/field-type';
import { instanceContext } from 'common/instance-context';
import { internal } from 'internal/index';
import { InternalEvent } from 'common/event-type';
import { PaymentInstrumentTokenization } from 'internal/tokenization/payment-instrument-tokenization';
import { SDKCommunication } from 'internal/sdk-communication';
import { ThreeDSv2Helper } from 'internal/tokenization/threeds-v2-helper';

const INSTANCE_CONFIG = {
  apiKey: '123',
  environmentUrl: 'https://example.com/',
  assetUrl: 'https://example.com/',
  hasExpiryDate: false,
};
const CONFIG_MESSAGES = [
  new ConfigurationMessage('3', FieldType.Cvv, 'cvv', 'cvv label', null, null, null, INSTANCE_CONFIG, false, false),
  new ConfigurationMessage('3', FieldType.CardNumber, 'card number', 'card number label', null, null, null, INSTANCE_CONFIG, false, false),
  new ConfigurationMessage(
    '3',
    FieldType.ExpiryDate,
    'card expiry date',
    'card expiry date label',
    null,
    null,
    null,
    INSTANCE_CONFIG,
    false,
    false,
  ),
  new ConfigurationMessage(
    '3',
    FieldType.ExpiryMonth,
    'card expiry month',
    'card expiry month label',
    null,
    null,
    null,
    INSTANCE_CONFIG,
    false,
    false,
  ),
  new ConfigurationMessage(
    '3',
    FieldType.ExpiryYear,
    'card expiry year',
    'card expiry year label',
    null,
    null,
    null,
    INSTANCE_CONFIG,
    false,
    false,
  ),
];

describe('[UNIT TEST] Hosted Fields Internal.', () => {
  const INSTANCE_CONTEXT = {
    environmentUrl: 'https://current.com/',
    assetUrl: 'asset-url',
    apiKey: 'apiKey',
    hasExpiryDate: false,
  };

  let input: HTMLInputElement;
  let loggerSpy: jasmine.Spy;
  let communicationSendSpy: jasmine.Spy;
  let internalApplyConfigurationSpy: jasmine.Spy;
  let communicationSubscribeSpy: jasmine.Spy;
  let communicationOnSpy: jasmine.Spy;
  let utilitiesConstructLogDetails: jasmine.Spy;
  let deviceFingerprinting: jasmine.Spy;
  let accessibilityHelperSpy: jasmine.Spy;

  beforeEach(() => {
    $('body').append($('<input></input><span></span>'));
    input = $('input').get(0) as HTMLInputElement;
    loggerSpy = spyOn(Utils.Logger, 'log').and.stub();
    communicationSendSpy = spyOn(SDKCommunication, 'send').and.stub();
    internalApplyConfigurationSpy = spyOn(internal, 'applyConfiguration').and.stub();
    communicationSubscribeSpy = spyOn(SDKCommunication, 'subscribe').and.stub();
    communicationOnSpy = spyOn(SDKCommunication, 'on').and.stub();
    utilitiesConstructLogDetails = spyOn(Utilities, 'constructLogDetails').and.stub();
    deviceFingerprinting = spyOn(DeviceFingerprinting, 'setup').and.stub();
    accessibilityHelperSpy = spyOn(accessibilityHelper, 'init').and.stub();
    spyOn(CssSanitizer, 'sanitize').and.stub();
    spyOn(Utils.StyleHelper, 'applyStyle').and.stub();
    spyOn(instanceContext, 'createNewContext').and.stub();
    spyOn(instanceContext, 'forInstanceId').and.returnValue(INSTANCE_CONTEXT);
    spyOn(eventHelper, 'init').and.stub();
  });

  afterEach(() => {
    $('body').empty();
  });

  it('should send frame ready event', () => {
    window.onload(undefined);

    expect(communicationSendSpy).toHaveBeenCalledWith(InternalEvent.FrameReady, undefined, jasmine.any(Function));
  });

  it('should listen for frame ready reply and apply configuration', (done: DoneFn) => {
    communicationSendSpy.and.callFake((event: InternalEvent, message: any, callback: Utils.MessageCallback) => {
      if (event === InternalEvent.FrameReady) {
        callback(CONFIG_MESSAGES[0], () => {
          expect(internalApplyConfigurationSpy).toHaveBeenCalledWith(CONFIG_MESSAGES[0]);
          done();
        });
      }
    });

    window.onload(undefined);
  });

  [FieldType.CardNumber, FieldType.Cvv].forEach((fieldType) => {
    it(`should register for card validation patterns if it is ${FieldType[fieldType]} field`, (done: DoneFn) => {
      fieldInfo.type = fieldType;

      communicationSendSpy.and.callFake((event: InternalEvent, message: any, callback: Utils.MessageCallback) => {
        if (event === InternalEvent.FrameReady) {
          callback(CONFIG_MESSAGES[0], () => {
            expect(communicationOnSpy).toHaveBeenCalledWith(InternalEvent.CardPatternsLoaded, jasmine.any(Function));
            done();
          });
        }
      });

      window.onload(undefined);
    });
  });

  it('should subscribe for tokenization request', () => {
    window.onload(undefined);

    expect(communicationSubscribeSpy).toHaveBeenCalledWith(
      InternalEvent.TokenizationRequest,
      PaymentInstrumentTokenization.tokenize,
    );
  });

  it('should subscribe for updateInvalidState event', () => {
    const eventHelperUpdateInvalidStateSpy: jasmine.Spy = spyOn(eventHelper, 'updateInvalidState').and.stub();
    communicationSubscribeSpy.and.callFake((event: InternalEvent, fn: Function) => {
      if (event === InternalEvent.UpdateInvalidFieldState) {
        fn();
      }
    });

    window.onload(undefined);

    expect(communicationSubscribeSpy).toHaveBeenCalledWith(
      InternalEvent.UpdateInvalidFieldState,
      jasmine.any(Function),
    );
    expect(eventHelperUpdateInvalidStateSpy).toHaveBeenCalled();
  });

  it('should subscribe for log event', (done: DoneFn) => {
    communicationSendSpy.and.callFake((event: InternalEvent, message: any, callback: Utils.MessageCallback) => {
      if (event === InternalEvent.FrameReady) {
        callback(CONFIG_MESSAGES[0], () => { /* empty function */ });
        expect(communicationSubscribeSpy).toHaveBeenCalledWith(InternalEvent.Log, jasmine.any(Function));
        done();
      }
    });

    window.onload(undefined);
  });

  it('should delegate error logging to common logger', (done: DoneFn) => {
    const expectedLogDetails: Utils.LogDetails = {
      environmentUrl: 'http://example.com',
      clientInfo: {
        correlationId: 'test_instance_id_12',
        apiKey: 'test_api_key',
        version: '1.2.0',
        appName: 'paysafe.js',
      },
    };
    utilitiesConstructLogDetails.and.returnValue(expectedLogDetails);
    communicationSubscribeSpy.and.callFake((event: InternalEvent, callback: Utils.MessageCallback) => {
      if (event === InternalEvent.Log) {
        const logMessage = new Utils.LogMessageEntity(Utils.LogType.ERROR, 'undefined is not constructor');
        callback(logMessage, undefined);
        expect(loggerSpy).toHaveBeenCalledWith(logMessage, expectedLogDetails);
        done();
      }
    });
    communicationSendSpy.and.callFake((event: InternalEvent, message: any, callback: Utils.MessageCallback) => {
      if (event === InternalEvent.FrameReady) {
        callback(CONFIG_MESSAGES[0], () => { /* empty function */ });
      }
    });

    window.onload(undefined);
  });

  it('should set setup device fingerprinting for card iframe', () => {
    internalApplyConfigurationSpy.and.callThrough();
    internal.applyConfiguration(CONFIG_MESSAGES[1]);

    expect(deviceFingerprinting).toHaveBeenCalled();
  });

  CONFIG_MESSAGES.forEach((configMessage) => {
    it(`should set call accessibilityHelper init with to ${configMessage.accessibilityLabel}`, () => {
      internalApplyConfigurationSpy.and.callThrough();
      internal.applyConfiguration(configMessage);

      expect(accessibilityHelperSpy).toHaveBeenCalledWith(
        configMessage.accessibilityLabel,
        configMessage.accessibilityErrorMessage,
      );
    });

    it(`should set placeholder to ${configMessage.placeholder}`, () => {
      internalApplyConfigurationSpy.and.callThrough();
      internal.applyConfiguration(configMessage);

      expect(input.placeholder).toBe(configMessage.placeholder);
    });
  });

  it('should subscribe for tokenization request for three ds v2', () => {
    window.onload(undefined);

    expect(communicationSubscribeSpy).toHaveBeenCalledWith(
      InternalEvent.TokenizationRequestThreeDsV2,
      ThreeDSv2Helper.tokenize,
    );
  });

  it('should subscribe for authentication request for three ds v2', () => {
    window.onload(undefined);

    expect(communicationSubscribeSpy).toHaveBeenCalledWith(
      InternalEvent.ThreeDSv2AuthenticationRequest,
      ThreeDSv2Helper.authenticate,
    );
  });

  it('should enable autofill on AllFramesReady event', () => {
    const autofillHandlerEnableAutofillSpy = spyOn(autofillHandler, 'enableAutofill').and.stub();
    communicationOnSpy.and.callFake((event: InternalEvent, callback: Utils.MessageCallback) => {
      if (event === InternalEvent.AllFramesReady) {
        callback('ExpiryDateConfiguration');
      }
    });

    window.onload(undefined);

    expect(autofillHandlerEnableAutofillSpy).toHaveBeenCalled();
  });

  it('should set type attribute to password for cvv input when maskCvv is true', () => {
    const cvvConfig = CONFIG_MESSAGES[0];
    cvvConfig.maskCvv = true;
    internalApplyConfigurationSpy.and.callThrough();
    internal.applyConfiguration(cvvConfig);
    expect(input.getAttribute('type')).toBe('password');
  });

  it('should invoke catchUnexpectedError on error.', () => {
    const error = {
      message: 'error',
      errorType: 'errorType',
    };

    spyOn(Utils, 'catchUnexpectedError').and.callFake((str: any, callback: Function) => {
      callback(error);
    });
    window.onload(undefined);
    const logMessageEntity = new Utils.LogMessageEntity(Utils.LogType.CONVERSION, error);
    expect(loggerSpy).toHaveBeenCalledWith(logMessageEntity, undefined);
  });

  it('should send UnlockTokenizeFunction event when unexpected error occurs', (done: DoneFn) => {
    spyOn(Utils, 'catchUnexpectedError').and.callFake((str: any, callback: Function) => {
      callback({
        message: 'error',
        errorType: 'errorType',
      });
      expect(communicationSendSpy).toHaveBeenCalledWith(InternalEvent.UnlockTokenizeFunction);
      done();
    });
    window.onload(undefined);
  });

  it('trace successfully adds log messages', () => {
    internalApplyConfigurationSpy.and.callThrough();
    internal.applyConfiguration(CONFIG_MESSAGES[1]);
    const args = communicationSendSpy.calls.allArgs();
    expect(communicationSendSpy.calls.count()).toBe(6);
    expect(args[0][0]).toBe(InternalEvent.LoadingLog);
    expect(args[0][1]).toEqual({
      message: 'HostedFieldsInternal: Populating field info for fieldType: Cvv.',
      instanceId: '3',
    });
  });
});

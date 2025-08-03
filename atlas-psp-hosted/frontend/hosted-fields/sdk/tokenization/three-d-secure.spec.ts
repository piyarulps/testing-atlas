import * as Logger from 'sdk/logger';
import { AuthenticationRequestMessage } from 'common/messages/authentication-request';
import { AuthenticationResultMessage } from 'common/messages/authentication-result';
import { instanceContext } from 'common/instance-context';
import { InternalEvent } from 'common/event-type';
import { matchErrorResponse } from 'sdk/spec-util.spec';
import { MessageParticipant } from 'common/message-participant';
import { VERSION } from 'common/meta-info';
import { Details, ThreeDSHelper } from 'sdk/tokenization/three-d-secure';
import {
  FormDetails, getCommunication, HostedError, LogMessageEntity, LogType, ThreeDSHtmlUtil,
} from 'hosted-utils';
import { ManagedCommunication, MessageCallback } from '../../common/managed-communication';

describe('[UNIT TEST] Three d secure.', () => {
  const SUCCESSFUL_PARES_LOG_MESSAGE = new LogMessageEntity(
    LogType.CONVERSION,
    'Successful receiving of paRes from ACS server.',
  );
  const SUCCESSFUL_REDIRECT_TO_ACS_LOG_MESSAGE = new LogMessageEntity(
    LogType.CONVERSION,
    'Successful redirect to ACS server page.',
  );
  const ASSET_URL = 'http://127.0.0.1:8056/';
  const ENVIRONMENT_URL = 'http://127.0.0.1:8056/';

  let communicationOnSpy: jasmine.Spy;
  let communicationSendSpy: jasmine.Spy;
  let loggerSpy: jasmine.Spy;
  let threeDsHtmlUtilOpenBankIframeMockSpy: jasmine.Spy;
  let removeThreeDSElementsMockSpy: jasmine.Spy;
  const DETAILS: Details = {
    acsUrl: '123',
    accountId: 321,
    instanceId: 'InstanceId-12345',
    enrollmentId: 'EnrollmentId-54321',
    paReq: 'PaReq-123',
    invocationId: 'invocationId-12345',
    vault: {
      holderName: 'John Smith',
      billingAddress: {
        country: 'CA',
        zip: 'M5H',
        state: 'ON',
        city: 'Smiths Falls',
        street: 'Aberdeen Ave',
        street2: 'No. 96',
      },
    },
  };
  let passedDetails: Details;

  beforeEach(() => {
    communicationOnSpy = spyOn(getCommunication(), 'on').and.stub();
    spyOn(instanceContext, 'forInstanceId').and.returnValue({
      environmentUrl: ENVIRONMENT_URL,
      assetUrl: ASSET_URL,
      apiKey: 'apikey',
      hasExpiryDate: false,
    });
    passedDetails = JSON.parse(JSON.stringify(DETAILS));
    communicationSendSpy = spyOn(ManagedCommunication, 'send').and.stub();
    loggerSpy = spyOn(Logger, 'log');
    threeDsHtmlUtilOpenBankIframeMockSpy = spyOn(ThreeDSHtmlUtil, 'openBankIframeMock').and.stub();
    removeThreeDSElementsMockSpy = spyOn(ThreeDSHtmlUtil, 'removeThreeDSElements');
    removeThreeDSElementsMockSpy.and.stub();
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('should subscribe for three d secure finished', () => {
    ThreeDSHelper.redirectToBankUrl(passedDetails, () => { /* empty function */ });

    expect(communicationOnSpy).toHaveBeenCalledWith('ThreeDSFinished', undefined, jasmine.any(Function));
  });

  ['', null, undefined].forEach((paRes) => {
    it('should invoke callback with not enrolled result for invalid paRes from acs', (done: DoneFn) => {
      communicationOnSpy.and.callFake((event: string, expectedSender: Window, callback: Function) => {
        callback(paRes, undefined);
      });

      ThreeDSHelper.redirectToBankUrl(passedDetails, (result: AuthenticationResultMessage) => {
        matchErrorResponse(result.error, HostedError.createNoPaResReturnedFromThreeDSError());
        expect(loggerSpy).toHaveBeenCalled();
        done();
      });
    });
  });

  it('should send authentication request to card number for valid paRes from acs', () => {
    communicationOnSpy.and.callFake((event: string, expectedSender: Window, callback: Function) => {
      callback('paRes', undefined);
    });

    ThreeDSHelper.redirectToBankUrl(passedDetails, () => { /* empty function */ });

    expect(communicationSendSpy).toHaveBeenCalledWith(
      InternalEvent.ThreeDSAuthenticationRequest,
      DETAILS.instanceId,
      MessageParticipant.CardNumber,
      jasmine.any(AuthenticationRequestMessage),
      jasmine.any(Function),
    );
  });

  it('should send authentication request with correct message to card number', (done: DoneFn) => {
    const paRes = 'paRes';
    communicationOnSpy.and.callFake((event: string, expectedSender: Window, callback: Function) => {
      callback(paRes, undefined);
    });

    communicationSendSpy.and.callFake(
      (event: InternalEvent, group: string, recipient: MessageParticipant, message: AuthenticationRequestMessage) => {
        expect(message.accountId).toEqual(DETAILS.accountId);
        expect(message.invocationId).toEqual(DETAILS.invocationId);
        expect(message.enrollmentId).toEqual(DETAILS.enrollmentId);
        expect(message.paRes).toEqual(paRes);
        expect(message.holderName).toEqual(DETAILS.vault.holderName);
        expect(message.country).toEqual(DETAILS.vault.billingAddress.country);
        expect(message.zip).toEqual(DETAILS.vault.billingAddress.zip);
        expect(message.state).toEqual(DETAILS.vault.billingAddress.state);
        expect(message.city).toEqual(DETAILS.vault.billingAddress.city);
        expect(message.street).toEqual(DETAILS.vault.billingAddress.street);
        expect(message.street2).toEqual(DETAILS.vault.billingAddress.street2);
        done();
      },
    );

    ThreeDSHelper.redirectToBankUrl(passedDetails, () => { /* empty function */ });
  });

  it('should log successful receiving of paRes conversion message', () => {
    communicationOnSpy.and.callFake((event: string, expectedSender: Window, callback: Function) => {
      callback('paRes', undefined);
    });

    ThreeDSHelper.redirectToBankUrl(passedDetails, () => { /* empty function */ });

    expect(loggerSpy).toHaveBeenCalledWith(SUCCESSFUL_PARES_LOG_MESSAGE, DETAILS.instanceId);
  });

  it('should notify callback with correct params', (done: DoneFn) => {
    threeDsHtmlUtilOpenBankIframeMockSpy.and.callFake(() => {
      const overlay = document.createElement('div');
      overlay.id = 'paysafe-3ds-overlay';
      document.body.appendChild(overlay);
    });
    const error = HostedError.createInvalidResponseError();
    const authMessage = new AuthenticationResultMessage(error, undefined);
    communicationOnSpy.and.callFake((event: string, expectedSender: Window, callback: Function) => {
      callback('paRes', undefined);
    });
    communicationSendSpy.and.callFake(
      (
        event: InternalEvent,
        instanceId: string,
        participent: MessageParticipant,
        message: AuthenticationRequestMessage,
        reply: MessageCallback,
      ) => {
        if (event === InternalEvent.ThreeDSAuthenticationRequest) {
          reply(authMessage);
        }
      },
    );

    ThreeDSHelper.redirectToBankUrl(passedDetails, (result: AuthenticationResultMessage) => {
      matchErrorResponse(result.error, error);
      done();
    });
  });

  it('should log conversion message for successful redirect to ACS server page', () => {
    ThreeDSHelper.redirectToBankUrl(passedDetails, () => { /* empty function */ });

    expect(loggerSpy).toHaveBeenCalledWith(SUCCESSFUL_REDIRECT_TO_ACS_LOG_MESSAGE, DETAILS.instanceId);
  });

  it('should invoke callback with error when close button is clicked', () => {
    removeThreeDSElementsMockSpy.and.callThrough();
    threeDsHtmlUtilOpenBankIframeMockSpy.and.callThrough();

    communicationOnSpy.and.callFake((event: string, expectedSender: Window, callback: Function) => {
      const closeButton = document.getElementById('paysafe-3ds-close-button');
      closeButton.click();
      callback('paRes', undefined);
    });
    communicationSendSpy.and.callFake(
      (
        event: InternalEvent,
        instanceId: string,
        participent: MessageParticipant,
        message: AuthenticationRequestMessage,
        reply: MessageCallback,
      ) => {
        reply(new AuthenticationResultMessage(undefined, 'token123'));
      },
    );

    ThreeDSHelper.redirectToBankUrl(passedDetails, (result: AuthenticationResultMessage) => {
      matchErrorResponse(result.error, HostedError.createAbortedAuthenticationError());
    });

    expect(loggerSpy).toHaveBeenCalledWith(
      new LogMessageEntity(LogType.CONVERSION, 'User aborted authentication.'),
      DETAILS.instanceId,
    );
  });

  it('should invoke callback with error', () => {
    threeDsHtmlUtilOpenBankIframeMockSpy.and.callThrough();

    communicationOnSpy.and.callFake(() => {
      const error: Function = threeDsHtmlUtilOpenBankIframeMockSpy.calls.mostRecent().args[1];
      error(HostedError.createAccountConfigurationError);
    });

    ThreeDSHelper.redirectToBankUrl(passedDetails, (result: AuthenticationResultMessage) => {
      matchErrorResponse(result.error, HostedError.createAccountConfigurationError());
      expect(communicationSendSpy).not.toHaveBeenCalled();
    });

    expect(loggerSpy).not.toHaveBeenCalledWith(
      new LogMessageEntity(LogType.CONVERSION, 'User aborted authentication.'),
      DETAILS.instanceId,
    );
  });

  it('should construct correct form details', () => {
    threeDsHtmlUtilOpenBankIframeMockSpy.and.callFake((details: FormDetails) => {
      expect(details.acsUrl).toEqual(DETAILS.acsUrl);
      expect(details.instanceId).toEqual(DETAILS.instanceId);
      expect(details.paReq).toEqual(DETAILS.paReq);
      expect(details.invocationId).toEqual(DETAILS.invocationId);
      expect(details.assetUrl).toEqual(ASSET_URL);
      expect(details.environmentUrl).toEqual(`${ENVIRONMENT_URL}js/`);
      expect(details.appName).toEqual('paysafe.js');
      expect(details.version).toEqual(VERSION);
    });

    ThreeDSHelper.redirectToBankUrl(passedDetails, () => { /* empty function */ });
  });
});

import * as Utils from 'common/utilities';
import { AuthenticationResultMessage } from 'common/messages/authentication-result';
import { instanceContext } from 'common/instance-context';
import { InternalEvent } from 'common/event-type';
import { ManagedCommunication } from 'common/managed-communication';
import { matchErrorResponse } from 'sdk/spec-util.spec';
import { MessageParticipant } from 'common/message-participant';
import { ThreeDSv2AuthenticationRequestMessage } from 'common/messages/threeds-v2-authentication-request';
import { ThreeDSv2Helper } from 'sdk/tokenization/three-d-secure-v2';
import { ThreeDSv2TokenizationResultMessage } from 'common/messages/threeds-v2-tokenization-result';
import { TokenizeOptions } from 'sdk/options/tokenize-options';
import { VERSION } from 'common/meta-info';
import { Details, TokenizationHelper } from 'sdk/tokenization/tokenization-helper';
import {
  HostedError,
  HostedErrorEntity,
  LogDetails,
  ThreeDSecureUtil,
  ThreeDSv2SdkChallengeOptions,
  ThreeDSv2SdkInvocationOptions,
} from 'hosted-utils';

describe('[UNIT TEST] Three d secure v2 handleThreeDSv2.', () => {
  const INSTANCE_ID = 'instanceId827163';
  const INVOCATION_ID = 'invocationId29385';
  const CARD_BIN = '45000300';
  const ACCOUNT_ID = 69847123;
  const TOKEN = 'SCVX4ATmyowPSCg1';
  const TOKENIZE_OPTIONS: TokenizeOptions = {
    threeDS: {
      amount: 123,
      currency: 'USD',
      accountId: ACCOUNT_ID,
      useThreeDSecureVersion2: true,
      authenticationPurpose: 'authPurpose',
      maxAuthorizationsForInstalmentPayment: 203,
      billingCycle: {
        endDate: '2019-03-20',
        frequency: 4,
      },
    },
    vault: {
      holderName: 'John Ivanov',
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
  const ASSET_URL = 'http://127.0.0.1:8056/';
  const ENVIRONMENT_URL = 'http://127.0.0.1:8056/';
  const API_KEY = 'apiKeyBase64Encoded';
  const DEVICE_FINGERPRINTING_ID = 'deviceFingerprintingId572635';
  const SDK_CHALLENGE_PAYLOAD = 'sdkChallengePayload235623631';
  const AUTHENTICATION_ID = 'authenticationId24657293';

  let threeDSecureUtilStartSpy: jasmine.Spy;
  let threeDSecureUtilChallengeSpy: jasmine.Spy;
  let tokenizeThreeDSv2Spy: jasmine.Spy;
  let managedCommunicationSendSpy: jasmine.Spy;

  beforeEach(() => {
    spyOn(instanceContext, 'forInstanceId').and.returnValue({
      environmentUrl: ENVIRONMENT_URL,
      assetUrl: ASSET_URL,
      apiKey: API_KEY,
      hasExpiryDate: false,
    });
    threeDSecureUtilStartSpy = spyOn(ThreeDSecureUtil, 'start').and.callFake(() =>
      Promise.resolve(DEVICE_FINGERPRINTING_ID));
    threeDSecureUtilChallengeSpy = spyOn(ThreeDSecureUtil, 'challenge').and.callFake(() =>
      Promise.resolve(AUTHENTICATION_ID));
    tokenizeThreeDSv2Spy = spyOn(TokenizationHelper, 'tokenizeThreeDSv2').and.callFake(() =>
      Promise.resolve(new ThreeDSv2TokenizationResultMessage(null, null, SDK_CHALLENGE_PAYLOAD)));
    spyOn(Utils, 'constructLogDetails').and.callFake(() =>
      createLogDetails());
    managedCommunicationSendSpy = spyOn(ManagedCommunication, 'send').and.stub();
  });

  it('should call ThreeDSecureUtil.start with correct params', (done: DoneFn) => {
    threeDSecureUtilStartSpy.and.callFake(
      (apiKey: string, startOptions: ThreeDSv2SdkInvocationOptions, logDetails: LogDetails) => {
        expect(apiKey).toEqual(API_KEY);
        expect(startOptions.environment).toEqual(ENVIRONMENT_URL);
        expect(startOptions.accountId).toEqual(ACCOUNT_ID);
        expect(startOptions.card.cardBin).toEqual(CARD_BIN);
        expect(logDetails).toEqual(createLogDetails());
        const expectedError = {
          hostedError: HostedError.createAbortedAuthenticationError(),
        };
        return Promise.reject(expectedError);
      },
    );

    ThreeDSv2Helper.handleThreeDSv2(INSTANCE_ID, INVOCATION_ID, CARD_BIN, createTokenizeOptions()).catch(
      (error: HostedErrorEntity) => {
        matchErrorResponse(error, HostedError.createAbortedAuthenticationError());
        done();
      },
    );
  });

  it('should call tokenizeThreeDSv2 with correct params', (done: DoneFn) => {
    tokenizeThreeDSv2Spy.and.callFake((details: Details, deviceFingerprintingId: string) => {
      expect(deviceFingerprintingId).toEqual(DEVICE_FINGERPRINTING_ID);
      expect(details.instanceId).toEqual(INSTANCE_ID);
      expect(details.invocationId).toEqual(INVOCATION_ID);
      expect(details.options).toEqual(createTokenizeOptions());
      const expectedError = {
        hostedError: HostedError.createAbortedAuthenticationError(),
      };
      return Promise.reject(expectedError);
    });

    ThreeDSv2Helper.handleThreeDSv2(INSTANCE_ID, INVOCATION_ID, CARD_BIN, createTokenizeOptions()).catch(
      (error: HostedErrorEntity) => {
        matchErrorResponse(error, HostedError.createAbortedAuthenticationError());
        done();
      },
    );
  });

  it('should return token if no challenge is required', (done: DoneFn) => {
    tokenizeThreeDSv2Spy.and.callFake(() =>
      Promise.resolve(new ThreeDSv2TokenizationResultMessage(null, TOKEN)));

    ThreeDSv2Helper.handleThreeDSv2(INSTANCE_ID, INVOCATION_ID, CARD_BIN, createTokenizeOptions()).then(
      (paymentToken: string) => {
        expect(paymentToken).toEqual(TOKEN);
        done();
      },
    );
  });

  it('should call challenge with correct params if sdkChallengePayload is present', (done: DoneFn) => {
    threeDSecureUtilChallengeSpy.and.callFake(
      (apiKey: string, challengeOptions: ThreeDSv2SdkChallengeOptions, logDetails: LogDetails) => {
        expect(apiKey).toEqual(API_KEY);
        expect(challengeOptions.environment).toEqual(ENVIRONMENT_URL);
        expect(challengeOptions.sdkChallengePayload).toEqual(SDK_CHALLENGE_PAYLOAD);
        expect(logDetails).toEqual(createLogDetails());
        const expectedError = {
          hostedError: HostedError.createAbortedAuthenticationError(),
        };
        return Promise.reject(expectedError);
      },
    );

    ThreeDSv2Helper.handleThreeDSv2(INSTANCE_ID, INVOCATION_ID, CARD_BIN, createTokenizeOptions()).catch(
      (error: HostedErrorEntity) => {
        matchErrorResponse(error, HostedError.createAbortedAuthenticationError());
        done();
      },
    );
  });

  it('should send correct authentication message to the card number field', (done: DoneFn) => {
    managedCommunicationSendSpy.and.callFake(
      (
        internalEvent: InternalEvent,
        instanceId: string,
        messageParticipant: MessageParticipant,
        authenticationMessage: ThreeDSv2AuthenticationRequestMessage,
        handleReply: (message: AuthenticationResultMessage) => void,
      ) => {
        expect(internalEvent).toEqual(InternalEvent.ThreeDSv2AuthenticationRequest);
        expect(instanceId).toEqual(INSTANCE_ID);
        expect(messageParticipant).toEqual(MessageParticipant.CardNumber);

        expect(authenticationMessage.authenticationId).toEqual(AUTHENTICATION_ID);
        expect(authenticationMessage.accountId).toEqual(ACCOUNT_ID);
        expect(authenticationMessage.invocationId).toEqual(INVOCATION_ID);

        expect(authenticationMessage.holderName).toEqual('John Ivanov');
        expect(authenticationMessage.country).toEqual('CA');
        expect(authenticationMessage.zip).toEqual('M5H');
        expect(authenticationMessage.state).toEqual('ON');
        expect(authenticationMessage.city).toEqual('Smiths Falls');
        expect(authenticationMessage.street).toEqual('Aberdeen Ave');
        expect(authenticationMessage.street2).toEqual('No. 96');

        handleReply(new AuthenticationResultMessage(HostedError.createAbortedAuthenticationError()));
      },
    );

    ThreeDSv2Helper.handleThreeDSv2(INSTANCE_ID, INVOCATION_ID, CARD_BIN, createTokenizeOptions()).catch(
      (error: HostedErrorEntity) => {
        matchErrorResponse(error, HostedError.createAbortedAuthenticationError());
        done();
      },
    );
  });

  it('should result with payment token after successful authentcation', (done: DoneFn) => {
    managedCommunicationSendSpy.and.callFake(
      (
        internalEvent: InternalEvent,
        instanceId: string,
        messageParticipant: MessageParticipant,
        authenticationMessage: ThreeDSv2AuthenticationRequestMessage,
        handleReply: (message: AuthenticationResultMessage) => void,
      ) => {
        handleReply(new AuthenticationResultMessage(null, TOKEN));
      },
    );

    ThreeDSv2Helper.handleThreeDSv2(INSTANCE_ID, INVOCATION_ID, CARD_BIN, createTokenizeOptions()).then(
      (paymentToken: string) => {
        expect(paymentToken).toEqual(TOKEN);
        done();
      },
    );
  });

  ['a', '', null, undefined].forEach((invalidHolderName) => {
    it(`should throw HostedFieldsError when holderName is ${invalidHolderName}`, (done: DoneFn) => {
      const tokenizeOptions = createTokenizeOptions();
      tokenizeOptions.vault.holderName = invalidHolderName;

      ThreeDSv2Helper.handleThreeDSv2(INSTANCE_ID, INVOCATION_ID, CARD_BIN, tokenizeOptions).catch(
        (error: HostedErrorEntity) => {
          matchErrorResponse(error, HostedError.createInvalidHolderNameError());
          done();
        },
      );
    });
  });

  function createTokenizeOptions(): TokenizeOptions {
    return JSON.parse(JSON.stringify(TOKENIZE_OPTIONS));
  }

  function createLogDetails(): LogDetails {
    return {
      environmentUrl: ENVIRONMENT_URL,
      clientInfo: {
        correlationId: INSTANCE_ID,
        apiKey: API_KEY,
        version: VERSION,
        appName: 'paysafe.js',
      },
    };
  }
});

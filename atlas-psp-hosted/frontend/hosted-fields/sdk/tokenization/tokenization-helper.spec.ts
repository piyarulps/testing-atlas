import * as Logger from 'sdk/logger';
import { instanceContext } from 'common/instance-context';
import { InternalEvent } from 'common/event-type';
import { MessageParticipant } from 'common/message-participant';
import { ThreeDSv2TokenizationRequestMessage } from 'common/messages/threeds-v2-tokenization-request';
import { ThreeDSv2TokenizationResultMessage } from 'common/messages/threeds-v2-tokenization-result';
import { TokenizationRequestMessage } from 'common/messages/tokenization-request';
import { TokenizationResultMessage } from 'common/messages/tokenization-result';
import { TokenizeOptions } from 'sdk/options/tokenize-options';
import { Details, TokenizationHelper } from 'sdk/tokenization/tokenization-helper';
import { HostedErrorEntity, LogMessageEntity, LogType } from 'hosted-utils';
import { ManagedCommunication, MessageCallback } from 'common/managed-communication';

describe('[UNIT TEST] Tokenization Helper tokenize.', () => {
  const INVOCATION_ID = 'invocationId12345';
  const INSTANCE_ID = 'instanceId9876';
  const EXPECTED_LIVE_URL = 'live url/';
  const API_KEY = 'sample_api_key';
  const ASSET_URL = 'live url/';
  const ACCOUNT_ID = 48124743821;

  let details: Details;
  let loggerSpy: jasmine.Spy;
  let communicationSendSpy: jasmine.Spy;

  beforeEach(() => {
    loggerSpy = spyOn(Logger, 'log').and.stub();
    details = {
      instanceId: INSTANCE_ID,
      invocationId: INVOCATION_ID,
      options: {
        threeDS: {
          amount: 1,
          currency: 'USD',
          accountId: ACCOUNT_ID,
          useThreeDSecureVersion2: true,
          authenticationPurpose: 'PAYMENT_TRANSACTION',
          maxAuthorizationsForInstalmentPayment: 321,
          billingCycle: {
            frequency: 3,
            endDate: '2023-09-03',
          },
        },
        vault: {
          billingAddress: {
            country: 'DE',
            zip: '04420',
            useAsShippingAddress: false,
          },
          shippingAddress: {
            country: 'BG',
          },
        },
      },
    };
    spyOn(instanceContext, 'forInstanceId').and.returnValue({
      apiKey: API_KEY,
      environmentUrl: EXPECTED_LIVE_URL,
      assetUrl: ASSET_URL,
      hasExpiryDate: false,
    });
    communicationSendSpy = spyOn(ManagedCommunication, 'send').and.stub();
  });

  it('should send tokenization request to card number field when options are not provided', () => {
    details.options = undefined;
    TokenizationHelper.tokenize(details, () => { /* empty function */ });

    expect(communicationSendSpy).toHaveBeenCalledWith(
      InternalEvent.TokenizationRequest,
      INSTANCE_ID,
      MessageParticipant.CardNumber,
      jasmine.any(TokenizationRequestMessage),
      jasmine.any(Function),
    );
  });

  it('should send tokenization request to card number field', () => {
    TokenizationHelper.tokenize(details, () => { /* empty function */ });

    expect(communicationSendSpy).toHaveBeenCalledWith(
      InternalEvent.TokenizationRequest,
      INSTANCE_ID,
      MessageParticipant.CardNumber,
      jasmine.any(TokenizationRequestMessage),
      jasmine.any(Function),
    );
  });

  it('should log tokenize function call with 3ds conversion message', () => {
    TokenizationHelper.tokenize(details, () => { /* empty function */ });

    expect(loggerSpy).toHaveBeenCalledWith(
      new LogMessageEntity(LogType.CONVERSION, 'Tokenize function call with 3DS.'),
      INSTANCE_ID,
    );
  });

  it('should log tokenize function call conversion message', () => {
    details.options = null;

    TokenizationHelper.tokenize(details, () => { /* empty function */ });

    expect(loggerSpy).toHaveBeenCalledWith(
      new LogMessageEntity(LogType.CONVERSION, 'Tokenize function call.'),
      INSTANCE_ID,
    );
  });

  it('should invoke callback with result on reply', (done: DoneFn) => {
    const expectedError = new HostedErrorEntity('1234', 'Sample message');
    const expectedMessage = new TokenizationResultMessage(expectedError, 'xyz123zyx');

    communicationSendSpy.and.callFake(
      (
        event: InternalEvent,
        id: string,
        participant: MessageParticipant,
        message: TokenizationRequestMessage,
        reply: MessageCallback,
      ) => {
        expect(reply).toEqual(jasmine.any(Function));
        expect(message).toBeDefined();
        matchTokenizationMessage(message, details.options);
        reply(expectedMessage);
      },
    );

    TokenizationHelper.tokenize(details, (message: TokenizationResultMessage) => {
      expect(message).toBe(expectedMessage);
      done();
    });
  });

  it('should send proper tokenization request message when billing cycle is not passed', (done: DoneFn) => {
    const options = JSON.parse(JSON.stringify(details.options));
    options.threeDS.billingCycle = undefined;
    details.options = options;

    communicationSendSpy.and.callFake(
      (
        event: InternalEvent,
        id: string,
        participant: MessageParticipant,
        message: TokenizationRequestMessage,
        reply: MessageCallback,
      ) => {
        expect(reply).toEqual(jasmine.any(Function));
        expect(message).toBeDefined();
        matchTokenizationMessage(message, options);
        done();
      },
    );

    TokenizationHelper.tokenize(details, () => { /* empty function */ });
  });

  it('should send proper tokenization request message when deviceFingerprintingId is provided', (done: DoneFn) => {
    const expectedMessage = new ThreeDSv2TokenizationResultMessage(null, 'xyz123zyx', 'challenge-payload');
    const deviceFingerprintingId = 'device-fingerprinting-id';

    communicationSendSpy.and.callFake(
      (
        event: InternalEvent,
        id: string,
        participant: MessageParticipant,
        message: ThreeDSv2TokenizationRequestMessage,
        reply: MessageCallback,
      ) => {
        expect(event).toEqual(InternalEvent.TokenizationRequestThreeDsV2);
        expect(id).toEqual(details.instanceId);
        expect(participant).toEqual(MessageParticipant.CardNumber);
        expect(message).toBeDefined();
        matchTokenizationMessage(message, details.options);
        expect(message.deviceFingerprintingId).toEqual(deviceFingerprintingId);
        expect(reply).toEqual(jasmine.any(Function));
        reply(JSON.parse(JSON.stringify(expectedMessage)));
      },
    );

    TokenizationHelper.tokenizeThreeDSv2(details, deviceFingerprintingId).then(
      (message: ThreeDSv2TokenizationResultMessage) => {
        expect(message.token).toEqual(expectedMessage.token);
        expect(message.sdkChallengePayload).toEqual(expectedMessage.sdkChallengePayload);
        done();
      },
    );
  });

  function matchTokenizationMessage(actual: TokenizationRequestMessage, expected: TokenizeOptions): void {
    expect(actual.amount).toEqual(expected.threeDS.amount);
    expect(actual.currency).toEqual(expected.threeDS.currency);
    expect(actual.accountId).toEqual(expected.threeDS.accountId);
    expect(actual.useThreeDSecureVersion2).toEqual(expected.threeDS.useThreeDSecureVersion2);
    expect(actual.authenticationPurpose).toEqual(expected.threeDS.authenticationPurpose);
    expect(actual.maxAuthorizationsForInstalmentPayment).toEqual(
      expected.threeDS.maxAuthorizationsForInstalmentPayment,
    );
    expect(actual.country).toEqual(expected.vault.billingAddress.country);
    expect(actual.zip).toEqual(expected.vault.billingAddress.zip);
    expect(actual.useAsShippingAddress).toEqual(expected.vault.billingAddress.useAsShippingAddress);
    expect(actual.shippingAddress).toEqual(expected.vault.shippingAddress);
    if (expected.threeDS.billingCycle) {
      expect(actual.billingCycle.endDate).toEqual(expected.threeDS.billingCycle.endDate);
      expect(actual.billingCycle.frequency).toEqual(expected.threeDS.billingCycle.frequency);
    } else {
      expect(actual.billingCycle).toBeUndefined();
    }
  }
});

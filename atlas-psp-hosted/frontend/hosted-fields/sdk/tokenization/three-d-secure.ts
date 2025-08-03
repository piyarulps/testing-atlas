import * as Logger from 'sdk/logger';
import { AuthenticationRequestMessage } from 'common/messages/authentication-request';
import { AuthenticationResultMessage } from 'common/messages/authentication-result';
import { instanceContext } from 'common/instance-context';
import { InternalEvent } from 'common/event-type';
import { ManagedCommunication } from 'common/managed-communication';
import { MessageParticipant } from 'common/message-participant';
import { VaultOptions } from 'sdk/options/tokenize-options';
import { VERSION } from 'common/meta-info';
import {
  FormDetails, getCommunication, HostedError, LogMessage, PAYSAFE_JS, ThreeDSHtmlUtil,
} from 'hosted-utils';

export type Details = {
  acsUrl: string;
  accountId: number;
  instanceId: string;
  enrollmentId: string;
  paReq: string;
  invocationId: string;
  vault: VaultOptions;
};

export interface Callback {
  (result: AuthenticationResultMessage): void;
}

export class ThreeDSHelper {
  public static redirectToBankUrl(details: Details, callback: Callback): void {
    const formDetails: FormDetails = ThreeDSHelper.constructFormDetails(details);
    const iframeWindow = ThreeDSHtmlUtil.openBankIframeMock(formDetails, (error: Function) => {
      if (error) {
        callback(new AuthenticationResultMessage(error()));
        if (error().code === '9042') {
          Logger.log(LogMessage.createAbortedAuthenticationError(), details.instanceId);
        }
      }
    });
    Logger.log(LogMessage.createSuccessfulRedirectToAcsServerMessage(), details.instanceId);
    getCommunication().on(InternalEvent[InternalEvent.ThreeDSFinished], iframeWindow, (message) => {
      ThreeDSHelper.handleThreeDSResult(message, details, callback);
    });
  }

  private static constructFormDetails(details: Details): FormDetails {
    return {
      acsUrl: details.acsUrl,
      instanceId: details.instanceId,
      paReq: details.paReq,
      invocationId: details.invocationId,
      assetUrl: instanceContext.forInstanceId(details.instanceId).assetUrl,
      environmentUrl: `${instanceContext.forInstanceId(details.instanceId).environmentUrl}js/`,
      appName: PAYSAFE_JS,
      version: VERSION,
    };
  }

  private static handleThreeDSResult(paRes: string, details: Details, callback: Callback): void {
    if (paRes) {
      Logger.log(LogMessage.createSuccessfulReceivingOfPaResMessage(), details.instanceId);
      ThreeDSHelper.authenticate(paRes, details, callback);
    } else {
      Logger.log(LogMessage.createNoPaResFromAcsMessage(), details.instanceId);
      callback({
        error: HostedError.createNoPaResReturnedFromThreeDSError(),
        token: undefined,
      });
    }
  }

  private static authenticate(paRes: string, details: Details, callback: Callback): void {
    ManagedCommunication.send(
      InternalEvent.ThreeDSAuthenticationRequest,
      details.instanceId,
      MessageParticipant.CardNumber,
      ThreeDSHelper.createAuthenticationMessage(paRes, details),
      (message: AuthenticationResultMessage) => {
        if (document.getElementById('paysafe-3ds-overlay')) {
          ThreeDSHtmlUtil.removeThreeDSElements();
          callback(message);
        }
      },
    );
  }

  private static createAuthenticationMessage(paRes: string, details: Details): AuthenticationRequestMessage {
    const message = new AuthenticationRequestMessage(
      paRes,
      details.enrollmentId,
      details.accountId,
      details.invocationId,
    );
    if (details.vault) {
      message.holderName = details.vault.holderName;
      const { billingAddress } = details.vault;
      if (billingAddress) {
        message.country = billingAddress.country;
        message.zip = billingAddress.zip;
        message.state = billingAddress.state;
        message.city = billingAddress.city;
        message.street = billingAddress.street;
        message.street2 = billingAddress.street2;
      }
    }
    return message;
  }
}

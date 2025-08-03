import { Injectable } from '@angular/core';
import {
  AccountInformation,
  BillingAddress,
  CommunicationEvent,
  ModifySavedCardAction,
  SetupConfigurationMessage,
  ShippingAddress,
} from 'common/communication-contract';
import {
  getCommunication, HostedErrorEntity, MessageCallback, ThreeDSv2Options,
} from 'hosted-utils';

// eslint-disable-next-line
// TODO find a workaround for eslint no-undef
type DetailsMessage = {
  additionalDetails: string;
  title: string;
  paymentDetails?: string;
};

export {
  AccountInformation,
  BillingAddress,
  SetupConfigurationMessage,
  ThreeDSv2Options,
  DetailsMessage,
  ShippingAddress,
};

@Injectable()
export class CommunicationProvider {
  onConfiguration = (callback: (message: SetupConfigurationMessage, reply: MessageCallback) => void): void => {
    getCommunication().on(CommunicationEvent.CONFIGURATION, window.parent, callback);
  };

  onFlowControlClose = (callback: () => void): void => {
    getCommunication().on(CommunicationEvent.FLOW_CONTROL_CLOSE, window.parent, callback);
  };

  subscribeFlowControlFailure = (callback: (details: DetailsMessage) => void): void => {
    getCommunication().subscribe(CommunicationEvent.FLOW_CONTROL_FAILURE, window.parent, callback);
  };

  subscribeFlowControlSuccess = (callback: (details: DetailsMessage) => void): void => {
    getCommunication().subscribe(CommunicationEvent.FLOW_CONTROL_SUCCESS, window.parent, callback);
  };

  sendClose = (): void => {
    getCommunication().send(CommunicationEvent.CLOSE, window.parent, undefined);
  };

  sendModifySavedCard = (paymentToken: string, action: ModifySavedCardAction[]): void => {
    getCommunication().send(CommunicationEvent.SAVED_CARD_MODIFICATION, window.parent, {
      paymentToken,
      action,
    });
  };

  sendTokenizationResult = (
    error: HostedErrorEntity,
    token: string,
    paymentMethod: string,
    saveInstrument: boolean,
    setInstrumentAsDefault: boolean,
  ): void => {
    getCommunication().send(CommunicationEvent.TOKENIZE_RESULT, window.parent, {
      error,
      token,
      paymentMethod,
      saveInstrument,
      setInstrumentAsDefault,
    });
  };

  sendLoaded = (): void => {
    getCommunication().send(CommunicationEvent.LOADED, window.parent, undefined);
  };
}

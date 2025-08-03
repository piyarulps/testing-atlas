import { Injectable } from '@angular/core';
import {
  AccountInformation,
  BillingAddress,
  CommunicationEvent,
  SetupConfigurationMessage
} from '../../../../common/communication-contract';
import {
  getCommunication,
  HostedErrorEntity,
  MessageCallback
} from '../../../../utils';
import { EVENT_TYPES, EventService } from './event.service';

export { AccountInformation, BillingAddress, SetupConfigurationMessage };

@Injectable()
export class CommunicationProvider {
  constructor(private eventService: EventService) {}

  onConfiguration(
    callback: (
      message: SetupConfigurationMessage,
      reply: MessageCallback
    ) => void
  ): void {
    getCommunication().subscribe(
      CommunicationEvent.CONFIGURATION,
      parent,
      callback
    );
  }

  onFlowControlClose(callback: () => void): void {
    getCommunication().subscribe(
      CommunicationEvent.FLOW_CONTROL_CLOSE,
      parent,
      callback
    );
  }

  subscribeFlowControlFailure(callback: (details: string) => void): void {
    getCommunication().subscribe(
      CommunicationEvent.FLOW_CONTROL_FAILURE,
      parent,
      callback
    );
  }

  subscribeFlowControlSuccess(callback: (details: string) => void): void {
    getCommunication().subscribe(
      CommunicationEvent.FLOW_CONTROL_SUCCESS,
      parent,
      callback
    );
  }

  sendClose(): void {
    getCommunication().send(CommunicationEvent.CLOSE, parent, undefined);
  }

  sendPaymentHandleStatus(status: string) {
    getCommunication().send(status, parent, undefined);
  }

  sendPaymentHandlePayable(error: HostedErrorEntity, paymentHandle: any): void {
    this.eventService.emit({
      type: EVENT_TYPES.PAYMENT_SUCCESS,
      data: null
    });
    getCommunication().send(CommunicationEvent.TOKENIZE_RESULT, parent, {
      error,
      paymentHandleToken: paymentHandle.paymentHandleToken,
      paymentMethod: paymentHandle.paymentType,
      customerOperation: paymentHandle.customerOperation,
      amount: paymentHandle.amount,
      transactionType: paymentHandle.transactionType
    });
  }

  sendLoaded(): void {
    getCommunication().send(CommunicationEvent.LOADED, parent, undefined);
  }

  sendCheckoutExpired(): void {
    getCommunication().send(
      CommunicationEvent.CHECKOUT_EXPIRED,
      parent,
      undefined
    );
  }
}

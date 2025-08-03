import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { Subscriber } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { CommunicationEvent } from '../../../../common/communication-contract';
import { COUNTRIES } from '../constants/countries';
import {
  DEFAULT_ERROR_MESSAGE,
  THREEDS_ERROR_MESSAGE,
  THREEDS_ERROR_SCENARIOS
} from './../shared/error-mapping';
import { ApiService } from './api.service';
import { CommunicationProvider } from './communication.provider';
import { ConfigService } from './config.service';
import { EVENT_TYPES, EventData, EventService } from './event.service';
import { SetupConfigProvider } from './setup-config.provider';
import { UtilService } from './util.service';

export const PAYMENT_HANDLE_ACTION_TYPES = {
  NONE: 'NONE',
  REDIRECT: 'REDIRECT'
};

export const PAYMENT_HANDLE_STATUS_TYPES = {
  FAILED: 'FAILED'
};

@Injectable()
export class PaymentHandleService {
  isValidAmount: boolean = true;
  private billingAddress: any;
  private selectedCard: any = {};

  constructor(
    private setupConfigProvider: SetupConfigProvider,
    private apiService: ApiService,
    private configService: ConfigService,
    private eventService: EventService,
    private communicationProvider: CommunicationProvider,
    private utilService: UtilService
  ) {}

  createApmPaymentHandle(data: any, eventData?: any, dontEmitEvents?: boolean) {
    data = this.prepareCreatePaymentHandlePayload(data);
    let paymentType = data.paymentType;
    let headers = {
      Simulator: this.configService.getSimulator()
    } as any;
    if ([null, undefined].indexOf(this.configService.getLiveMode()) === -1) {
      headers['Live-Mode'] = this.configService.getLiveMode().toString();
    }
    delete data.billingDetails.id;
    if (!dontEmitEvents) {
      this.emitEvents(
        paymentType,
        EVENT_TYPES.PAYMENT_HANDLE_CREATE_IN_PROGRESS,
        eventData
      );
    }
    return this.makeApiCall(
      this.configService.URLS.SINGLE_USE_PAYMENT_HANDLES,
      'POST',
      data,
      headers
    ).pipe(
      map((res: any) => {
        return this.handlePaymentHandleResponse(res, paymentType);
      }),
      catchError((err: any) => {
        return of(this.handlePaymentHandleError(err, paymentType, dontEmitEvents));
      })
    );
  }

  createPaymentHandle(data: any, dontEmitEvents?: boolean) {
    data = this.prepareCreatePaymentHandlePayload(data);
    let paymentType = data.paymentType;
    data.singleUseCustomerToken = this.setupConfigProvider.customerId;
    delete data.billingDetails.id;
    if (!dontEmitEvents) {
      this.emitEvents(
        paymentType,
        EVENT_TYPES.PAYMENT_HANDLE_CREATE_IN_PROGRESS
      );
    }
    let headers = {
      Simulator: this.configService.getSimulator()
    } as any;
    if ([null, undefined].indexOf(this.configService.getLiveMode()) === -1) {
      headers['Live-Mode'] = this.configService.getLiveMode().toString();
    }
    return this.makeApiCall(
      this.configService.URLS.SINGLE_USE_PAYMENT_HANDLES,
      'POST',
      data,
      headers
    ).pipe(
      map((res: any) => {
        return this.handlePaymentHandleResponse(res, paymentType);
      }),
      catchError((err: any) => {
        return of(this.handlePaymentHandleError(err, paymentType, dontEmitEvents));
      })
    );
  }

  private handlePaymentHandleError(
    err: any,
    paymentType: string,
    dontEmitEvents: boolean
  ) {
    if (!dontEmitEvents) {
      this.emitEvents(paymentType, EVENT_TYPES.PAYMENT_HANDLE_CREATE_FAILURE);
    }
    return throwError(err);
  }

  createSavedPaymentHandle(data: any) {
    data = this.prepareCreatePaymentHandlePayload(data);
    let paymentType = data.paymentType;
    data.customerOperation = 'ADD';
    data.singleUseCustomerToken = this.setupConfigProvider.customerId;
    if (data.billingDetails.id) {
      data.billingDetailsId = data.billingDetails.id;
      delete data.billingDetails;
    }
    this.emitEvents(paymentType, EVENT_TYPES.PAYMENT_HANDLE_CREATE_IN_PROGRESS);
    return this.makeApiCall(
      this.configService.URLS.SINGLE_USE_PAYMENT_HANDLES,
      'POST',
      data,
      {}
    ).pipe(
      map((res: any) => {
        return this.handlePaymentHandleResponse(res, paymentType);
      }),
      catchError((err: any) => {
        this.emitEvents(paymentType, EVENT_TYPES.PAYMENT_HANDLE_CREATE_FAILURE);
        return throwError(err);
      })
    );
  }

  createPaymentHandleFromSavedPaymentHandle(data: any) {
    data = this.prepareCreatePaymentHandlePayload(data);
    let paymentType = data.paymentType;
    data.singleUseCustomerToken = this.setupConfigProvider.customerId;
    if (data.billingDetails.id) {
      data.billingDetailsId = data.billingDetails.id;
      delete data.billingDetails;
    }
    this.emitEvents(paymentType, EVENT_TYPES.PAYMENT_HANDLE_CREATE_IN_PROGRESS);
    return this.makeApiCall(
      this.configService.URLS.SINGLE_USE_PAYMENT_HANDLES,
      'POST',
      data,
      {}
    ).pipe(
      map((res: any) => {
        return this.handlePaymentHandleResponse(res, paymentType);
      }),
      catchError((err: any) => {
        this.emitEvents(paymentType, EVENT_TYPES.PAYMENT_HANDLE_CREATE_FAILURE);
        return throwError(err);
      })
    );
  }

  private handlePaymentHandleResponse(res: any, paymentType: string) {
    this.checkPaymentHandleFailedStatus(res);
    this.emitEvents(paymentType, EVENT_TYPES.PAYMENT_HANDLE_CREATE_SUCCESS);
    this.communicationProvider.sendPaymentHandleStatus(
      CommunicationEvent.PAYMENT_HANDLE_CREATED
    );
    return res;
  }

  private checkPaymentHandleFailedStatus(res: any) {
    if (PAYMENT_HANDLE_STATUS_TYPES.FAILED === res.status) {
      switch (res.statusMessage) {
        case THREEDS_ERROR_SCENARIOS.NO_LIABILITY_SHIFT_AS_CARD_NOT_ENROLLED_FOR_THREEDS:
          throw new Error(
            THREEDS_ERROR_MESSAGE.NO_LIABILITY_SHIFT_AS_CARD_NOT_ENROLLED_FOR_THREEDS
          );
        case THREEDS_ERROR_SCENARIOS.NO_LIABILITY_SHIFT_AS_THREEDS_AUTH_ERROR:
          throw new Error(
            THREEDS_ERROR_MESSAGE.NO_LIABILITY_SHIFT_AS_THREEDS_AUTH_ERROR
          );
        case THREEDS_ERROR_SCENARIOS.NO_LIABILITY_SHIFT_AS_THREEDS_AUTH_UNAVAILABLE:
          throw new Error(
            THREEDS_ERROR_MESSAGE.NO_LIABILITY_SHIFT_AS_THREEDS_AUTH_UNAVAILABLE
          );
        case THREEDS_ERROR_SCENARIOS.NO_LIABILITY_SHIFT_AS_THREEDS_ENROLLMENT_UNAVAILABLE:
          throw new Error(
            THREEDS_ERROR_MESSAGE.NO_LIABILITY_SHIFT_AS_THREEDS_ENROLLMENT_UNAVAILABLE
          );
        default:
          throw new Error(DEFAULT_ERROR_MESSAGE);
      }
    }
  }

  getPaymentHandleStatus(paymentHandleToken: string) {
    return this.apiService.request({
      url: this.configService.URLS.FIND_SINGLE_USE_PAYMENT_HANDLE,
      method: 'POST',
      body: {
        paymentHandleToken
      },
      headers: {
        'Content-Type': 'application/json;charset=UTF-8'
      }
    });
  }

  editSavedPaymentHandle(data: any) {
    data = this.prepareCreatePaymentHandlePayload(data);
    let paymentType = data.paymentType;
    data.customerOperation = 'EDIT';
    data.singleUseCustomerToken = this.setupConfigProvider.customerId;
    if (data.billingDetails.id) {
      data.billingDetailsId = data.billingDetails.id;
      delete data.billingDetails;
    }
    delete data.transactionType;
    this.emitEvents(paymentType, EVENT_TYPES.PAYMENT_HANDLE_EDIT_IN_PROGRESS);
    return this.makeApiCall(
      this.configService.URLS.SINGLE_USE_PAYMENT_HANDLES,
      'POST',
      data,
      {},
      true
    ).pipe(
      map((res: any) => {
        this.emitEvents(paymentType, EVENT_TYPES.PAYMENT_HANDLE_EDIT_SUCCESS);
        return res;
      }),
      catchError((err: any) => {
        this.emitEvents(paymentType, EVENT_TYPES.PAYMENT_HANDLE_EDIT_FAILURE);
        return throwError(err);
      })
    );
  }

  deleteSavedPaymentHandle(
    savedPaymentHandleToken: string,
    paymentMethod: string
  ) {
    const payload = {
      merchantRefNum: this.setupConfigProvider.merchantRefNum,
      customerOperation: 'DELETE',
      singleUseCustomerToken: this.setupConfigProvider.customerId,
      paymentHandleTokenFrom: savedPaymentHandleToken,
      paymentType: paymentMethod,
      dupCheck: false,
      returnLinks: [
        {
          rel: 'on_completed',
          href: 'https://api.qa.atlas.com/checkout/v2/pages/redirect-success.html',
          method: 'GET'
        },
        {
          rel: 'on_failed',
          href: 'https://api.qa.atlas.com/checkout/v2/pages/redirect-error.html',
          method: 'GET'
        },
        {
          rel: 'default',
          href: 'https://api.qa.atlas.com/checkout/v2/pages/redirect-success.html',
          method: 'GET'
        }
      ]
    };
    return this.apiService.request({
      url: this.configService.URLS.SINGLE_USE_PAYMENT_HANDLES,
      method: 'POST',
      body: payload
    });
  }

  setBillingAddress(address: any) {
    this.billingAddress = address || {};
  }

  getBillingAddress() {
    return this.billingAddress;
  }

  private validatePayload(payload: any) {
    if (payload.amount <= 0 || isNaN(+payload.amount)) {
      throw Error('Please provide valid amount');
    } else if (!(payload.billingDetails || payload.billingDetailsId)) {
      throw Error('Please provide billing details');
    } else if (payload.billingDetails) {
      this.validateAddress(payload.billingDetails);
    }
  }

  private validateAddress(billingAddress: any) {
    let country = (
      (billingAddress && billingAddress.country) ||
      ''
    ).toUpperCase();
    if (!billingAddress || !Object.keys(billingAddress).length) {
      throw Error('Please provide billing details');
    } else if (COUNTRIES.findIndex((v) => v.code === country) === -1) {
      throw Error('Please provide valid country in billing details');
    }
  }

  private makeApiCall(
    url: string,
    method: string,
    body: any,
    headers: { [key: string]: any },
    dontValidate?: boolean
  ): Observable<any> {
    if (!dontValidate) {
      try {
        this.validatePayload(body);
      } catch (ex) {
        return Observable.create((subscriber: Subscriber<any>) => {
          subscriber.error(ex);
        });
      }
    }
    this.eventService.emit({
      type: EVENT_TYPES.HIDE_ALERT,
      data: null
    });
    return this.apiService.request({
      url,
      method,
      body,
      headers
    });
  }

  private emitEvents(
    paymentType: string,
    event: string,
    eventData?: EventData
  ) {
    const data = {
      paymentType
    } as EventData;
    if (eventData) {
      data.heading = eventData.heading;
      data.message = eventData.message;
      data.details = eventData.details;
    }
    this.eventService.emit({
      type: event,
      data
    });
  }

  private setAccountId(handle: any) {
    if (
      this.setupConfigProvider &&
      this.setupConfigProvider.selectedPaymentMethod &&
      this.setupConfigProvider.selectedPaymentMethod.id &&
      this.setupConfigProvider.paymentMethodDetails &&
      (this.setupConfigProvider.paymentMethodDetails as any)[
        this.setupConfigProvider.selectedPaymentMethod.id.toLowerCase()
      ]
    ) {
      let accountId =
        (this.setupConfigProvider.paymentMethodDetails as any)[
          this.setupConfigProvider.selectedPaymentMethod.id.toLowerCase()
        ].accountId || '';
      if (accountId && accountId !== '') {
        handle.accountId = accountId;
      }
    }
  }

  private prepareCreatePaymentHandlePayload(handle: any) {
    if (this.setupConfigProvider.payout) {
      handle.transactionType = 'ORIGINAL_CREDIT';
      if (
        [
          'VIPPREFERRED',
          'SIGHTLINE',
          'SKRILL',
          'INSTANTACH',
          'NETELLER',
          'ACH',
          'EFT',
          'PAYPAL'
        ].indexOf(handle.paymentType) > -1
      ) {
        handle.transactionType = 'STANDALONE_CREDIT';
      }
    } else {
      handle.transactionType = 'PAYMENT';
    }
    handle.amount = this.setupConfigProvider.amount;
    handle.currencyCode = this.setupConfigProvider.currency;
    handle.profile = this.setupConfigProvider.customer;
    this.setAccountId(handle);
    handle.billingDetails = handle.billingDetails || {
      ...this.getBillingAddress()
    };
    handle.customerIp = '172.0.0.1';
    handle.merchantRefNum = this.setupConfigProvider.merchantRefNum;
    handle.merchantDescriptor = this.setupConfigProvider.merchantDescriptor;
    handle.shippingDetails = this.setupConfigProvider.shippingDetails;
    handle.dupCheck = false;
    if (handle.paymentType === 'NETELLER') {
      handle.dupCheck = true;
    }
    handle.deviceFingerprinting = {
      threatMetrixSessionId: this.setupConfigProvider.instanceId
    };
    let threeDs: any;
    threeDs = this.setupConfigProvider.threeDs || {};
    threeDs.authenticationPurpose =
      threeDs.authenticationPurpose || 'PAYMENT_TRANSACTION';
    threeDs.messageCategory = threeDs.messageCategory || 'PAYMENT';
    threeDs.merchantUrl = threeDs.merchantUrl || window.location.href;

    let cardScheme = this.selectedCard.code;
    if (
      this.setupConfigProvider.accountConfiguration &&
      this.setupConfigProvider.accountConfiguration.threeDsVersionConfig &&
      cardScheme &&
      this.setupConfigProvider.accountConfiguration.threeDsVersionConfig[
        cardScheme
      ] === 'THREE_D_S_TWO' &&
      handle.paymentType === 'CARD'
    ) {
      handle.threeDs = threeDs;
    }
    this.prepareReturnLinks(handle);
    return handle;
  }

  private prepareReturnLinks(handle: any) {
    handle.returnLinks = [];
    this.addSuccessPageToReturnLinks(['on_completed'], handle);
    this.addFailurePageToReturnLinks(['on_failed'], handle);
    this.addSuccessPageToReturnLinks(['default'], handle);
  }

  private addSuccessPageToReturnLinks(statuses: string[], handle: any) {
    const url = this.getReturnLink(handle.paymentType, true);
    for (let status of statuses) {
      handle.returnLinks.push({
        rel: status,
        href: url,
        method: 'GET'
      });
    }
  }

  private addFailurePageToReturnLinks(statuses: string[], handle: any) {
    const url = this.getReturnLink(handle.paymentType, false);
    for (let status of statuses) {
      handle.returnLinks.push({
        rel: status,
        href: url,
        method: 'GET'
      });
    }
  }

  private getReturnLink(paymentMethod: string, isSuccessPage: boolean) {
    const url = isSuccessPage
      ? this.configService.PAGE_URLS.REDIRECT_SUCCESS
      : this.configService.PAGE_URLS.REDIRECT_FAILURE;
    if (['VIPPREFERRED', 'SIGHTLINE'].indexOf(paymentMethod) > -1) {
      return url;
    }
    return this.utilService.isEdgeBrowser()
      ? this.configService.PAGE_URLS.REDIRECT_CLOSE
      : url;
  }

  setSelectedCard(selectedCard: any) {
    this.selectedCard = selectedCard;
  }
}

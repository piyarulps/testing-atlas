import { async, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { Logger } from '../../../../utils';
import { PaymentHandleStatus } from '../constants/payment-handle-status';
import { CommunicationProvider } from './communication.provider';
import { ConfigService } from './config.service';
import { EventData, EventService } from './event.service';
import { PaymentHandleService } from './payment-handle.service';
import { PopUpHandlerService } from './popup-handler.service';
import {
  LINK_TYPES,
  REDIRECTION_EVENTS,
  RedirectionHandlerService
} from './redirection-handler.service';
import { UtilService } from './util.service';

describe('RedirectionHandlerService', () => {
  let router: Router;
  let data: EventData = {
    paymentType: null
  };
  let service: RedirectionHandlerService;

  let navigateSpy: jasmine.Spy;
  let paymentHandleResponse = {
    links: [
      {
        rel: LINK_TYPES.PAYMENT_REDIRECT,
        href: 'https://link.com',
        method: 'GET'
      }
    ]
  };

  beforeEach(async(() => {
    router = jasmine.createSpyObj('Router', ['navigate']);
    const paymentHandleServiceObj = jasmine.createSpyObj(
      'PaymentHandleService',
      ['getPaymentHandleStatus']
    );
    const communicationProviderObj = jasmine.createSpyObj(
      'CommunicationProvider',
      ['sendPaymentHandleStatus']
    );
    navigateSpy = <jasmine.Spy>router.navigate;
    navigateSpy.and.stub();
    paymentHandleResponse = {
      links: [
        {
          rel: LINK_TYPES.PAYMENT_REDIRECT,
          href: 'https://link.com',
          method: 'GET'
        }
      ]
    };

    TestBed.configureTestingModule({
      providers: [
        RedirectionHandlerService,
        { provide: Router, useValue: router },
        EventService,
        PopUpHandlerService,
        ConfigService,
        { provide: PaymentHandleService, useValue: paymentHandleServiceObj },
        { provide: CommunicationProvider, useValue: communicationProviderObj },
        UtilService
      ]
    })
      .compileComponents()
      .then(() => {
        service = TestBed.get(RedirectionHandlerService);
        spyOn(Logger, 'log');
      });
  }));

  it('handleRedirectFlow method should open a new window and register listeners', (done) => {
    let callbacks = {
      success: () => {},
      failure: () => {}
    };
    let childWindow = <any>{
      focus: () => {},
      location: {
        href: ''
      }
    };
    let openSpy = spyOn(window, 'open').and.returnValue(childWindow);
    let listenerSpy = spyOn(window, 'addEventListener');
    spyOn(childWindow, 'focus');
    spyOn(callbacks, 'success');
    spyOn(callbacks, 'failure');
    service
      .handleRedirectFlow(
        paymentHandleResponse,
        callbacks.success,
        callbacks.failure,
        data
      )
      .then(() => {
        expect(childWindow.focus).toHaveBeenCalled();
        expect(openSpy.calls.mostRecent().args[1]).toEqual(
          'redirection window'
        );
        expect(listenerSpy.calls.mostRecent().args[0]).toEqual('message');
        expect(typeof listenerSpy.calls.mostRecent().args[1]).toEqual(
          'function'
        );
        done();
      });
  });

  it('handleRedirectFlow method should register message listener for redirect success events', (done) => {
    let callbacks = {
      success: () => {},
      failure: () => {}
    };
    let childWindow = <any>{
      focus: () => {},
      close: () => {},
      location: {
        href: ''
      }
    };
    const paymentHandleServiceSpy = TestBed.get(PaymentHandleService);
    paymentHandleServiceSpy.getPaymentHandleStatus.and.returnValue(
      of({
        status: PaymentHandleStatus.PAYABLE
      })
    );
    paymentHandleResponse.links[0].href = 'https://link.com';
    let listenerSpy = spyOn(window, 'addEventListener');
    let removeListenerSpy = spyOn(window, 'removeEventListener');
    spyOn(window, 'open').and.returnValue(childWindow);
    spyOn(childWindow, 'focus');
    spyOn(childWindow, 'close');
    spyOn(callbacks, 'success');
    spyOn(callbacks, 'failure');
    service
      .handleRedirectFlow(
        paymentHandleResponse,
        callbacks.success,
        callbacks.failure,
        data
      )
      .then(() => {
        let listener = listenerSpy.calls.mostRecent().args[1];
        let event = {
          source: childWindow,
          data: {
            event: REDIRECTION_EVENTS.REDIRECT_SUCCESS,
            data: {}
          }
        };
        listener(event);
        expect(callbacks.success).toHaveBeenCalled();
        expect(childWindow.close).toHaveBeenCalled();
        expect(removeListenerSpy.calls.mostRecent().args[0]).toBe('message');
        expect(removeListenerSpy.calls.mostRecent().args[1]).toBe(listener);
        done();
      });
  });

  it('handleRedirectFlow method should register message listener for redirect failure events', (done) => {
    let callbacks = {
      success: () => {},
      failure: () => {}
    };
    let childWindow = <any>{
      focus: () => {},
      close: () => {},
      location: {
        href: ''
      }
    };
    paymentHandleResponse.links[0].href = 'https://link.com';
    let listenerSpy = spyOn(window, 'addEventListener');
    let removeListenerSpy = spyOn(window, 'removeEventListener');
    spyOn(window, 'open').and.returnValue(childWindow);
    spyOn(childWindow, 'focus');
    spyOn(childWindow, 'close');
    spyOn(callbacks, 'success');
    spyOn(callbacks, 'failure');
    service
      .handleRedirectFlow(
        paymentHandleResponse,
        callbacks.success,
        callbacks.failure,
        data,
        true
      )
      .then(() => {
        let listener = listenerSpy.calls.mostRecent().args[1];
        let event = {
          source: childWindow,
          data: {
            event: REDIRECTION_EVENTS.REDIRECT_FAILED,
            data: {}
          }
        };
        listener(event);
        expect(callbacks.failure).toHaveBeenCalled();
        expect(childWindow.close).toHaveBeenCalled();
        expect(removeListenerSpy.calls.mostRecent().args[0]).toBe('message');
        expect(removeListenerSpy.calls.mostRecent().args[1]).toBe(listener);
        expect(navigateSpy).toHaveBeenCalled();
        done();
      });
  });

  it('should handle Redirect Flow by accepting the Payment Handle', (done) => {
    let callbacks = {
      success: () => {},
      failure: () => {}
    };
    let childWindow = <any>{
      focus: () => {},
      location: {
        href: ''
      }
    };
    paymentHandleResponse.links[0].href = 'https://www.atlas.com';
    let openSpy = spyOn(window, 'open').and.returnValue(childWindow);
    let listenerSpy = spyOn(window, 'addEventListener');
    spyOn(childWindow, 'focus');
    spyOn(callbacks, 'success');
    spyOn(callbacks, 'failure');
    service
      .handleRedirectFlow(
        paymentHandleResponse,
        callbacks.success,
        callbacks.failure,
        data
      )
      .then(() => {
        expect(childWindow.focus).toHaveBeenCalled();
        expect(openSpy.calls.mostRecent().args[1]).toEqual(
          'redirection window'
        );
        expect(listenerSpy.calls.mostRecent().args[0]).toEqual('message');
        expect(typeof listenerSpy.calls.mostRecent().args[1]).toEqual(
          'function'
        );
        done();
      });
  });

  it('should handle Redirect flow for Payment Handle not containing any Redirect Links', (done) => {
    let callbacks = {
      success: () => {},
      failure: () => {}
    };
    let paymentHandle = {
      returnLinks: [{}]
    };
    paymentHandle.returnLinks = [];
    spyOn(callbacks, 'failure');
    service
      .handleRedirectFlow(
        paymentHandle,
        callbacks.success,
        callbacks.failure,
        data
      )
      .then(() => {
        expect(callbacks.failure).toHaveBeenCalled();
        done();
      });
  });

  it('should listen for Redirect Window close events and invoke failure accordingly', fakeAsync(() => {
    let callbacks = {
      success: () => {},
      failure: () => {}
    };
    let childWindow = <any>{
      focus: () => {},
      close: () => {},
      closed: true,
      location: {
        href: ''
      }
    };
    paymentHandleResponse.links[0].href = 'https://www.atlas.com';
    let listenerSpy = spyOn(window, 'addEventListener');
    let removeListenerSpy = spyOn(window, 'removeEventListener');
    spyOn(window, 'open').and.returnValue(childWindow);
    spyOn(childWindow, 'focus');
    spyOn(childWindow, 'close');
    spyOn(callbacks, 'success');
    spyOn(callbacks, 'failure');
    TestBed.get(PaymentHandleService).getPaymentHandleStatus.and.returnValue(
      of({ status: 'INITIATED' })
    );
    service.handleRedirectFlow(
      paymentHandleResponse,
      callbacks.success,
      callbacks.failure,
      data,
      true
    );
    tick(1000);
    let listener = listenerSpy.calls.mostRecent().args[1];
    expect(callbacks.failure).toHaveBeenCalled();
    expect(childWindow.close).toHaveBeenCalled();
    expect(removeListenerSpy.calls.mostRecent().args[0]).toBe('message');
    expect(removeListenerSpy.calls.mostRecent().args[1]).toBe(listener);
    expect(navigateSpy).toHaveBeenCalled();
  }));
});

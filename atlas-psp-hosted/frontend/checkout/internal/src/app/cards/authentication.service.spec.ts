import { ErrorHandlerService } from 'internal/src/app/cards/error-handler.service';
import { InternalLoggerService } from 'internal/src/app/shared/services/internal-logger.service';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { TestBed } from '@angular/core/testing';
import { TRANSLATIONS } from 'internal/src/app/shared/translations';
import {
  AjaxRequest,
  AuthenticationRequest,
  BasicResponse,
  ClientInfo,
  FormDetails,
  getCommunication,
  HostedError,
  LogMessageEntity,
  LogType,
  RequestData,
  SavedCardTokenizeRequest,
  ThreeDSHtmlUtil,
  TokenizeRequest,
} from 'hosted-utils';
import { AuthenticationService, Details } from 'internal/src/app/cards/authentication.service';
import { CommunicationError, ErrorType } from 'internal/src/app/shared/helpers/error-mapping.helper';
import { ModalState, ModalStateService } from 'internal/src/app/shared/services/modal-state.service';

describe('[UNIT TEST] AuthenticationService.', () => {
  const API_KEY = 'test';
  const ACS_URL = 'https://acs.url/';
  const ACCOUT_ID = 12345;
  const ENVIRONMENT_URL = 'http://127.0.0.1:8056/';
  const ENROLLMENT_ID = '1234567';
  const PAREQ = '743thewioty75th';

  const CLIENT_INFO: ClientInfo = {
    correlationId: 'abb23442-4782-11e7-a919-92ebcb67fe33',
    version: '1.9.0',
    invocationId: '123',
    appName: 'paysafe.checkout',
  };

  const noop: any = (): void => { /** Empty Function */ };

  let details: Details;
  let request: TokenizeRequest;
  let savedCardRequest: SavedCardTokenizeRequest;
  let authenticationService: AuthenticationService;

  let ajaxRequestSendSpy: jasmine.Spy;
  let communicationOnSpy: jasmine.Spy;
  let threeDsHtmlUtilOpenBankIframeMockSpy: jasmine.Spy;
  let internalLoggerServiceLogSpy: jasmine.Spy;
  let errorHandlerHandleBackendErrorSpy: jasmine.Spy;
  let modalStateServiceSetModalStateSpy: jasmine.Spy;

  beforeEach(() => {
    const modalStateService: jasmine.SpyObj<ModalStateService> = jasmine.createSpyObj('ModalStateService', [
      'setModalState',
    ]);
    const errorHandler: jasmine.SpyObj<ErrorHandlerService> = jasmine.createSpyObj('ErrorHandlerService', [
      'handleBackendError',
    ]);
    const setupConfig: any = { translation: TRANSLATIONS.en_US };
    const logger: jasmine.SpyObj<InternalLoggerService> = jasmine.createSpyObj('InternalLoggerService', ['log']);

    request = {
      card: {
        cardNum: '4111111111111111',
        cardExpiry: {
          month: '10',
          year: '2020',
        },
        cvv: '123',
        holderName: 'John Smith',
      },
      billingAddress: undefined,
    };

    savedCardRequest = {
      card: {
        cvv: '123',
        paymentToken: 'testPaymentToken',
      },
      singleUseProfileToken: 'testSingleUseProfileToken',
      billingAddress: undefined,
    };

    TestBed.configureTestingModule({
      providers: [
        AuthenticationService,
        { provide: ModalStateService, useValue: modalStateService },
        { provide: ErrorHandlerService, useValue: errorHandler },
        { provide: SetupConfigProvider, useValue: setupConfig },
        { provide: InternalLoggerService, useValue: logger },
      ],
    });
    authenticationService = TestBed.get(AuthenticationService);

    communicationOnSpy = spyOn(getCommunication(), 'on').and.stub();
    threeDsHtmlUtilOpenBankIframeMockSpy = spyOn(ThreeDSHtmlUtil, 'openBankIframeMock').and.stub();
    spyOn(ThreeDSHtmlUtil, 'removeThreeDSElements').and.stub();
    ajaxRequestSendSpy = spyOn(AjaxRequest, 'send').and.stub();
    internalLoggerServiceLogSpy = logger.log;
    errorHandlerHandleBackendErrorSpy = errorHandler.handleBackendError;
    modalStateServiceSetModalStateSpy = modalStateService.setModalState;
    details = JSON.parse(
      JSON.stringify({
        apiKey: 'test',
        acsUrl: 'https://acs.url/',
        accountId: 12345,
        environmentUrl: 'http://127.0.0.1:8056/',
        enrollmentId: '1234567',
        paReq: '743thewioty75th',
        basicRequest: request,
        clientInfo: CLIENT_INFO,
      }),
    );
  });

  it('should subscribe for three d secure finished', () => {
    authenticationService.redirectToBankUrl(
      details,
      noop,
      noop,
    );

    expect(communicationOnSpy).toHaveBeenCalledWith('ThreeDSFinished', undefined, jasmine.any(Function));
  });

  it('should construct correct form details', (done: DoneFn) => {
    threeDsHtmlUtilOpenBankIframeMockSpy.and.callFake((formDetails: FormDetails) => {
      expect(formDetails.acsUrl).toEqual(ACS_URL);
      expect(formDetails.instanceId).toEqual(CLIENT_INFO.correlationId);
      expect(formDetails.paReq).toEqual(PAREQ);
      expect(formDetails.invocationId).toEqual(CLIENT_INFO.invocationId);
      expect(formDetails.assetUrl).toEqual(ENVIRONMENT_URL);
      expect(formDetails.environmentUrl).toEqual(`${ENVIRONMENT_URL}checkout/`);
      expect(formDetails.appName).toEqual(CLIENT_INFO.appName);
      expect(formDetails.version).toEqual(CLIENT_INFO.version);
      done();
    });

    authenticationService.redirectToBankUrl(
      details,
      noop,
      noop,
    );
  });

  it('should invoke errorCallback when no paRes is returned', (done: DoneFn) => {
    invokeCommunicationOnCallback();

    authenticationService.redirectToBankUrl(
      details,
      (error: CommunicationError) => {
        expect(error).toEqual({
          message:
            '3D Secure authentication failed. Please try again with the same card or another payment instrument. '
            + 'Reference Number: ',
          type: ErrorType.Display,
        });
        done();
      },
      () => {
        fail('Success should not be invoked');
      },
    );
  });

  it('should send correct authentication request', (done: DoneFn) => {
    invokeCommunicationOnCallback('paRes');

    ajaxRequestSendSpy.and.callFake((url: string, data: RequestData) => {
      const requestBody: AuthenticationRequest = data.body;
      expect(data.apiKey).toEqual(API_KEY);
      expect(data.clientInfo).toEqual(CLIENT_INFO);
      expect(requestBody.threeDSecureAuthentication.paRes).toEqual('paRes');
      expect(requestBody.threeDSecureAuthentication.accountId).toEqual(ACCOUT_ID);
      expect(requestBody.card).toEqual(request.card);
      expect(requestBody.billingAddress).toBeUndefined('billingAddress is defined');
      done();
    });

    authenticationService.redirectToBankUrl(
      details,
      noop,
      noop,
    );
  });

  it('should send correct savedCardAuthentication request', (done: DoneFn) => {
    details.basicRequest = savedCardRequest;
    invokeCommunicationOnCallback('paRes');

    ajaxRequestSendSpy.and.callFake((url: string, data: RequestData) => {
      type SavedCardAuthenticationRequest = AuthenticationRequest & {
        singleUseProfileToken: string;
      };
      const requestBody: SavedCardAuthenticationRequest = data.body;
      expect(data.apiKey).toEqual(API_KEY);
      expect(data.clientInfo).toEqual(CLIENT_INFO);
      expect(requestBody.threeDSecureAuthentication.paRes).toEqual('paRes');
      expect(requestBody.threeDSecureAuthentication.accountId).toEqual(ACCOUT_ID);
      expect(requestBody.card).toEqual(savedCardRequest.card);
      expect(requestBody.singleUseProfileToken).toEqual(savedCardRequest.singleUseProfileToken);
      expect(requestBody.billingAddress).toBeUndefined('billingAddress is defined');
      done();
    });

    authenticationService.redirectToBankUrl(
      details,
      noop,
      noop,
    );
  });

  it('should invoke ajax handler with correct uri', (done: DoneFn) => {
    const expectedUrl = `${ENVIRONMENT_URL}checkout/api/v1/three-d-secure/authentications/${ENROLLMENT_ID}`;

    invokeCommunicationOnCallback('paRes');
    ajaxRequestSendSpy.and.callFake((url: string) => {
      expect(url).toEqual(expectedUrl);
      done();
    });

    authenticationService.redirectToBankUrl(
      details,
      noop,
      noop,
    );
  });

  it('should invoke ajax handler with correct uri when using saved card', (done: DoneFn) => {
    details.basicRequest = savedCardRequest;
    const expectedUrl = `${ENVIRONMENT_URL}checkout/api/v1/card/three-d-secure/authentications/${ENROLLMENT_ID}`;

    invokeCommunicationOnCallback('paRes');
    ajaxRequestSendSpy.and.callFake((url: string) => {
      expect(url).toEqual(expectedUrl);
      done();
    });

    authenticationService.redirectToBankUrl(
      details,
      noop,
      noop,
    );
  });

  it('should reply with payment token on success', (done: DoneFn) => {
    const respone: BasicResponse = {
      paymentToken: 'dasf432erfw',
    };
    threeDsHtmlUtilOpenBankIframeMockSpy.and.callFake(() => {
      const threeDsDiv: HTMLDivElement = document.createElement('div');
      threeDsDiv.id = 'paysafe-3ds-overlay';
      document.body.appendChild(threeDsDiv);
    });
    ajaxRequestSendSpy.and.callFake((url: string, data: RequestData, onError: Function, onSuccess: Function) => {
      onSuccess(respone);
    });
    invokeCommunicationOnCallback('paRes');

    authenticationService.redirectToBankUrl(
      details,
      (error: any) => {
        fail(`An error occured: ${error}`);
      },
      (token: string) => {
        expect(token).toEqual(respone.paymentToken);
        done();
      },
    );
  });

  it('should log successful receiving of paRes conversion message', () => {
    communicationOnSpy.and.callFake((event: string, expectedSender: Window, callback: Function) => {
      callback('paRes', undefined);
    });

    authenticationService.redirectToBankUrl(
      details,
      noop,
      noop,
    );

    expect(internalLoggerServiceLogSpy).toHaveBeenCalledWith(
      new LogMessageEntity(LogType.CONVERSION, 'Successful receiving of paRes from ACS server.'),
    );
  });

  it('should log no paRes returned from the 3DS page conversion message', () => {
    communicationOnSpy.and.callFake((event: string, expectedSender: Window, callback: Function) => {
      callback(undefined, undefined);
    });

    authenticationService.redirectToBankUrl(
      details,
      noop,
      noop,
    );

    expect(internalLoggerServiceLogSpy).toHaveBeenCalledWith(
      new LogMessageEntity(LogType.CONVERSION, 'No paRes returned from the 3DS page.'),
    );
  });

  it('should log successful redirect to ACS server page conversion message', () => {
    authenticationService.redirectToBankUrl(
      details,
      noop,
      noop,
    );

    expect(internalLoggerServiceLogSpy).toHaveBeenCalledWith(
      new LogMessageEntity(LogType.CONVERSION, 'Successful redirect to ACS server page.'),
    );
  });

  it('should invoke error callback on error from ajax handler', (done: DoneFn) => {
    invokeCommunicationOnCallback('paRes');

    ajaxRequestSendSpy.and.callFake((url: string, data: RequestData, onError: Function) => {
      onError();
    });

    authenticationService.redirectToBankUrl(
      details,
      () => {
        expect(errorHandlerHandleBackendErrorSpy).toHaveBeenCalled();
        done();
      },
      () => {
        fail('Success callback invoked');
      },
    );
  });

  it('should set default modalState when errorCallback is invoke', (done: DoneFn) => {
    communicationOnSpy.and.callFake(() => {
      const error: Function = threeDsHtmlUtilOpenBankIframeMockSpy.calls.mostRecent().args[1];
      error(HostedError.createAccountConfigurationError);
    });

    authenticationService.redirectToBankUrl(
      details,
      (errorCallback: CommunicationError) => {
        matchErrorResponse(errorCallback.error, HostedError.createAccountConfigurationError());
        expect(internalLoggerServiceLogSpy).not.toHaveBeenCalledWith(
          new LogMessageEntity(LogType.CONVERSION, 'User aborted authentication.'),
        );
        expect(modalStateServiceSetModalStateSpy).toHaveBeenCalledWith(ModalState.DEFAULT);
        done();
      },
      () => {
        fail('Success callback invoked');
      },
    );
  });

  it('should set default modalState when errorCallback is invoke', (done: DoneFn) => {
    communicationOnSpy.and.callFake(() => {
      const error: Function = threeDsHtmlUtilOpenBankIframeMockSpy.calls.mostRecent().args[1];
      error(HostedError.createAbortedAuthenticationError);
    });

    authenticationService.redirectToBankUrl(
      details,
      (errorCallback: CommunicationError) => {
        matchErrorResponse(errorCallback.error, HostedError.createAbortedAuthenticationError());
        expect(internalLoggerServiceLogSpy).toHaveBeenCalledWith(
          new LogMessageEntity(LogType.CONVERSION, 'User aborted authentication.'),
        );
        expect(modalStateServiceSetModalStateSpy).toHaveBeenCalledWith(ModalState.DEFAULT);
        done();
      },
      () => {
        fail('Success callback invoked');
      },
    );
  });

  function invokeCommunicationOnCallback(paRes?: string): void {
    communicationOnSpy.and.callFake((event: string, expectedSender: Window, callback: Function) => {
      callback(paRes);
    });
  }

  function matchErrorResponse(actual: any, expected: any): void {
    expect(actual.code).toEqual(expected.code);
    expect(actual.detailedMessage).toEqual(expected.detailedMessage);
    expect(actual.displayMessage).toEqual(expected.displayMessage);
  }
});

import * as Util from 'hosted-utils';
import { CommunicationErrorCallback } from 'internal/src/app/shared/helpers/error-mapping.helper';
import { CommunicationProvider } from 'internal/src/app/shared/providers/communication.provider';
import { ErrorHandlerService } from 'internal/src/app/cards/error-handler.service';
import { ModifySavedCardAction } from 'common/communication-contract';
import { SavedCardEditService } from 'internal/src/app/cards/saved-card-edit/saved-card-edit.service';
import { SavedCardsService } from 'internal/src/app/cards/saved-cards.service';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { TestBed } from '@angular/core/testing';

describe('[UNIT TEST] SavedCardEditService.', () => {
  const instanceId = 'abb23442-4782-11e7-a919-92ebcb67fe33';
  const version = '1.0.0';
  const apiKey = 'apikey';
  const paymentToken = 'SCv59fFxcbPT5qfB';
  const profileToken = 'SPdQdMpIVjUE9aqP';
  const clientInfo: Util.ClientInfo = {
    correlationId: instanceId,
    version,
    invocationId: 'invocationId123',
    appName: 'paysafe.checkout',
  };

  let request: any;
  let savedCardEditService: SavedCardEditService;

  let ajaxRequestSendSpy: jasmine.Spy;
  let errorHandlerHandleBackendErrorSpy: jasmine.Spy;
  let savedCardsUpdateCardSpy: jasmine.Spy;
  let communicationProviderSpy: jasmine.Spy;
  const savedCardsService: jasmine.SpyObj<SavedCardsService> = jasmine.createSpyObj('SavedCardsService', [
    'updateCard',
  ]);

  beforeEach(() => {
    const setupConfigProvider: jasmine.SpyObj<SetupConfigProvider> = jasmine.createSpyObj('SetupConfigProvider', [
      'getClientInfo',
    ]);
    const errorHandlerService: jasmine.SpyObj<ErrorHandlerService> = jasmine.createSpyObj('ErrorHandlerService', [
      'handleBackendError',
    ]);

    const communicationProvider: jasmine.SpyObj<CommunicationProvider> = jasmine.createSpyObj('CommunicationProvider', [
      'sendModifySavedCard',
    ]);
    savedCardsService.selectedCard = {
      value: {
        cardExpiry: {
          month: '11',
          year: '19',
        },
        paymentToken,
      },
    } as any;
    savedCardsUpdateCardSpy = savedCardsService.updateCard;
    setupConfigProvider.apiKey = apiKey;
    setupConfigProvider.version = version;
    setupConfigProvider.instanceId = instanceId;
    setupConfigProvider.environment = 'https://hosted.test.paysafe.com/';
    setupConfigProvider.singleUseProfileToken = profileToken;
    setupConfigProvider.getClientInfo.and.returnValue(clientInfo);
    errorHandlerHandleBackendErrorSpy = errorHandlerService.handleBackendError;
    communicationProviderSpy = communicationProvider.sendModifySavedCard;

    request = {
      card: {
        cardExpiry: {
          month: '10',
          year: '2020',
        },
        defaultCardIndicator: true,
        paymentToken,
      },
      singleUseProfileToken: profileToken,
    };

    ajaxRequestSendSpy = spyOn(Util.AjaxRequest, 'send').and.stub();
    TestBed.configureTestingModule({
      providers: [
        SavedCardEditService,
        { provide: SavedCardsService, useValue: savedCardsService },
        { provide: SetupConfigProvider, useValue: setupConfigProvider },
        { provide: ErrorHandlerService, useValue: errorHandlerService },
        { provide: CommunicationProvider, useValue: communicationProvider },
      ],
    }).compileComponents();
    savedCardEditService = TestBed.get(SavedCardEditService);
  });

  it('should invoke ajax handler with correct request body', () => {
    const expectedData: Util.RequestData = {
      apiKey,
      clientInfo,
      body: request,
    };
    updateCard(
      () => { /** Empty function */ },
      () => { /** Empty function */ },
    );
    expect(ajaxRequestSendSpy).toHaveBeenCalledWith(
      jasmine.any(String),
      expectedData,
      jasmine.any(Function),
      jasmine.any(Function),
      jasmine.any(Function),
    );
  });

  it('should invoke success callback and updateCard on success', (done: DoneFn) => {
    ajaxRequestSendSpy.and.callFake((url: string, data: Util.RequestData, onError: Function, onSuccess: Function) => {
      onSuccess();
    });
    updateCard(
      () => {
        fail('Error callback invoked');
      },
      () => {
        request.card.cardExpiry.expired = false;
        expect(savedCardsUpdateCardSpy).toHaveBeenCalledWith(
          request.card.cardExpiry,
          request.card.defaultCardIndicator,
        );
        done();
      },
    );
  });

  it('should invoke error callback on error from ajax handler', (done: DoneFn) => {
    ajaxRequestSendSpy.and.callFake((url: string, data: Util.RequestData, onError: Function) => {
      onError();
    });
    updateCard(
      () => {
        expect(errorHandlerHandleBackendErrorSpy).toHaveBeenCalled();
        done();
      },
      () => {
        fail('Success callback invoked');
      },
    );
  });

  it('should send modify saved card event with correct request body', (done: DoneFn) => {
    ajaxRequestSendSpy.and.callFake((url: string, data: Util.RequestData, onError: Function, onSuccess: Function) => {
      onSuccess();
    });

    savedCardEditService.sendUpdateCardRequest(request.card.cardExpiry, true, () => {
      fail('Error callback should not be invoked');
    },
    () => {
      expect(communicationProviderSpy).toHaveBeenCalledWith(paymentToken, [ModifySavedCardAction.expiryDateModified,
        ModifySavedCardAction.setAsDefault]);
      done();
    });
  });

  it('should send modify saved card event with setAsDefault action only', (done: DoneFn) => {
    ajaxRequestSendSpy.and.callFake((url: string, data: Util.RequestData, onError: Function, onSuccess: Function) => {
      onSuccess();
    });

    savedCardEditService.sendUpdateCardRequest(savedCardsService.selectedCard.value.cardExpiry, true, () => {
      fail('Error callback should not be invoked');
    },
    () => {
      expect(communicationProviderSpy).toHaveBeenCalledWith(paymentToken, [ModifySavedCardAction.setAsDefault]);
      done();
    });
  });

  it('should send modify saved card event with expiryDateModified action only', (done: DoneFn) => {
    ajaxRequestSendSpy.and.callFake((url: string, data: Util.RequestData, onError: Function, onSuccess: Function) => {
      onSuccess();
    });

    savedCardEditService.sendUpdateCardRequest(request.card.cardExpiry, false, () => {
      fail('Error callback should not be invoked');
    },
    () => {
      expect(communicationProviderSpy).toHaveBeenCalledWith(paymentToken, [ModifySavedCardAction.expiryDateModified]);
      done();
    });
  });

  it('should not send modify saved card event', (done: DoneFn) => {
    ajaxRequestSendSpy.and.callFake((url: string, data: Util.RequestData, onError: Function, onSuccess: Function) => {
      onSuccess();
    });

    savedCardEditService.sendUpdateCardRequest(savedCardsService.selectedCard.value.cardExpiry, false, () => {
      fail('Error callback should not be invoked');
    },
    () => {
      expect(communicationProviderSpy).not.toHaveBeenCalled();
      expect(savedCardsService.updateCard).toHaveBeenCalled();
      done();
    });
  });

  function updateCard(onError: CommunicationErrorCallback, onSuccess: () => void): void {
    savedCardEditService.sendUpdateCardRequest(request.card.cardExpiry, true, onError, onSuccess);
  }
});

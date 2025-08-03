import { CommunicationProvider } from 'internal/src/app/shared/providers/communication.provider';
import { ErrorHandlerService } from 'internal/src/app/cards/error-handler.service';
import { ModalStateService } from 'internal/src/app/shared/services/modal-state.service';
import { ModifySavedCardAction } from 'common/communication-contract';
import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { SavedCard } from 'internal/src/app/shared/models/saved-card';
import { SavedCardDeleteService } from 'internal/src/app/cards/saved-card-delete/saved-card-delete.service';
import { SavedCardsService } from 'internal/src/app/cards/saved-cards.service';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { TestBed } from '@angular/core/testing';
import {
  AjaxRequest, ClientInfo, PAYSAFE_CHECKOUT, RequestData,
} from 'hosted-utils';

describe('[UNIT TEST] SavedCardDeleteService.', () => {
  let savedCardsService: jasmine.SpyObj<SavedCardsService>;
  let savedCardDeleteService: jasmine.SpyObj<SavedCardDeleteService>;
  let setupConfig: jasmine.SpyObj<SetupConfigProvider>;
  let errorHandlerService: jasmine.SpyObj<ErrorHandlerService>;
  let ajaxRequestSendSpy: jasmine.Spy;
  let communicationProviderSpy: jasmine.Spy;

  const savedCards: SavedCard[] = [
    {
      lastDigits: '4312',
      cardExpiry: { month: '11', year: '2025' },
      holderName: 'John',
      cardBin: '423456',
      paymentToken: 'SC0t42HQlmUjgwiP',
    },
    {
      lastDigits: '1233',
      cardExpiry: { month: '02', year: '2020' },
      holderName: 'Max',
      cardBin: '414114',
      paymentToken: 'SCXA2ey53uP5dNe5',
    },
    {
      lastDigits: '1112',
      cardExpiry: { month: '02', year: '2017' },
      holderName: 'Peter',
      cardBin: '414114',
      paymentToken: 'SCeg3CmWsigwkAwz',
    },
  ];

  const clientInfo: ClientInfo = {
    correlationId: 'instanceId',
    version: 'version',
    appName: PAYSAFE_CHECKOUT,
  };

  const requestDeleteData: RequestData = {
    apiKey: 'apiKey',
    clientInfo,
    body: {
      card: {
        paymentToken: savedCards[0].paymentToken,
      },
      singleUseProfileToken: 'singleUseProfileToken',
    },
  };

  beforeEach(() => {
    setupConfig = jasmine.createSpyObj('SetupConfigProvider', ['getClientInfo']);
    setupConfig.savedCards = savedCards.slice();
    const communicationProvider: jasmine.SpyObj<CommunicationProvider> = jasmine.createSpyObj('CommunicationProvider', [
      'sendModifySavedCard',
    ]);
    TestBed.configureTestingModule({
      providers: [
        SavedCardsService,
        SavedCardDeleteService,
        ModalStateService,
        NavigationService,
        { provide: CommunicationProvider, useValue: communicationProvider },
        {
          provide: ErrorHandlerService,
          useValue: jasmine.createSpyObj('ErrorHandlerService', ['handleBackendError']),
        },
        {
          provide: SetupConfigProvider,
          useValue: setupConfig,
        },
      ],
    }).compileComponents();

    ajaxRequestSendSpy = spyOn(AjaxRequest, 'send').and.stub();
    savedCardsService = TestBed.get(SavedCardsService);
    savedCardDeleteService = TestBed.get(SavedCardDeleteService);
    errorHandlerService = TestBed.get(ErrorHandlerService);
    setupConfig = TestBed.get(SetupConfigProvider);
    setupConfig.environment = 'https://';
    setupConfig.apiKey = 'apiKey';
    setupConfig.instanceId = 'instanceId';
    setupConfig.version = 'version';
    setupConfig.singleUseProfileToken = 'singleUseProfileToken';
    setupConfig.getClientInfo.and.returnValue(clientInfo);
    communicationProviderSpy = communicationProvider.sendModifySavedCard;
  });

  it('should delete card', (done: DoneFn) => {
    savedCardsService.selectCard(0);
    spyOn(savedCardsService, 'deleteLocalCard').and.callThrough();
    expect(setupConfig.savedCards.length).toBe(3);

    ajaxRequestSendSpy.and.callFake((url: string, data: RequestData, onError: Function, onSuccess: Function) => {
      onSuccess(true);
    });

    savedCardDeleteService.deleteCard().subscribe(() => {
      expect(setupConfig.savedCards.length).toBe(2);
      expect(ajaxRequestSendSpy).toHaveBeenCalledWith(
        'https://checkout/api/v1/card/delete',
        requestDeleteData,
        jasmine.any(Function),
        jasmine.any(Function),
        jasmine.any(Function),
      );
      expect(savedCardsService.deleteLocalCard).toHaveBeenCalled();
      expect(communicationProviderSpy).toHaveBeenCalledWith(requestDeleteData.body.card.paymentToken,
        [ModifySavedCardAction.deleted]);
      done();
    });
  });

  it('should skip deleting local card when remote delete fails', (done: DoneFn) => {
    savedCardsService.selectCard(0);
    expect(setupConfig.savedCards.length).toBe(3);

    ajaxRequestSendSpy.and.callFake((url: string, data: RequestData, onError: Function) => {
      onError();
    });

    savedCardDeleteService.deleteCard().subscribe(
      () => { /** Empty function */ },
      () => {
        expect(setupConfig.savedCards.length).toBe(3);
        expect(ajaxRequestSendSpy).toHaveBeenCalledWith(
          'https://checkout/api/v1/card/delete',
          requestDeleteData,
          jasmine.any(Function),
          jasmine.any(Function),
          jasmine.any(Function),
        );
        expect(errorHandlerService.handleBackendError).toHaveBeenCalled();
        done();
      },
    );
  });
});

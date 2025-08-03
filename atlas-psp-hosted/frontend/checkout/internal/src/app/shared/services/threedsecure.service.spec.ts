import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { TestBed } from '@angular/core/testing';
import { ThreeDSecureService } from 'internal/src/app/shared/services/threedsecure.service';
import {
  ClientInfo, ThreeDSecureUtil, ThreeDsV2Config, TokenizeRequest,
} from 'hosted-utils';

describe('[UNIT TEST] ThreeDSecureService.', () => {
  const API_KEY = 'apiKey';
  const ENVIRONMENT = 'TEST';
  const CARD_BIN = '111111';
  const CLIENT_INFO: ClientInfo = {
    correlationId: 'instanceId',
    apiKey: 'apiKey',
    version: '1.0',
    appName: 'paysafe.checkout',
  };
  const THREE_DS_CONFIG: ThreeDsV2Config = {
    merchantEnabled: true,
    brandsToDeviceFingerprint: ['VISA', 'MASTERCARD', 'MAESTRO', 'AMERICAN_EXPRESS'],
  };
  const TOKENIZE_REQUEST: TokenizeRequest = {
    card: {
      cardNum: '11111111111111',
      cardExpiry: {
        month: '10',
        year: '2020',
      },
      cvv: '123',
      holderName: 'john smith',
    },
    billingAddress: {
      city: 'Pernik',
      country: 'CA',
      zip: '2300',
      street: 'Ivan Rilski',
      state: 'ON',
      street2: 'Ivan Rilski 2',
    },
    threeDSecure: {
      amount: 100,
      currency: 'USD',
      accountId: 123456,
      merchantUrl: 'http://test.com',
    },
  };

  let threeDSecureService: ThreeDSecureService;

  beforeEach(() => {
    const setupConfigProvider: jasmine.SpyObj<SetupConfigProvider> = jasmine.createSpyObj('SetupConfigProvider', [
      'getClientInfo',
    ]);
    setupConfigProvider.apiKey = API_KEY;
    setupConfigProvider.environment = ENVIRONMENT;
    setupConfigProvider.threeDSecureV2Details = THREE_DS_CONFIG;

    TestBed.configureTestingModule({
      providers: [ThreeDSecureService, { provide: SetupConfigProvider, useValue: setupConfigProvider }],
    });

    threeDSecureService = TestBed.get(ThreeDSecureService);
    setupConfigProvider.getClientInfo.and.returnValue(CLIENT_INFO);
  });

  it('should invoke ThreeDSecureUtil.handleThreeDsV2Lifecycle with proper parameters', () => {
    const spy: jasmine.Spy = spyOn(ThreeDSecureUtil, 'handleThreeDsV2Lifecycle').and.returnValue(null);
    threeDSecureService.handleThreeDsV2Lifecycle(TOKENIZE_REQUEST, CARD_BIN);

    expect(spy).toHaveBeenCalledWith({
      tokenizeRequest: TOKENIZE_REQUEST,
      brandsToDeviceFingerprint: THREE_DS_CONFIG.brandsToDeviceFingerprint,
      clientInfo: CLIENT_INFO,
      apiKey: API_KEY,
      environment: ENVIRONMENT,
      cardBin: CARD_BIN,
    });
  });

  it('should invoke ThreeDSecureUtil.handleThreeDsV2SavedCardLifecycle with proper parameters', () => {
    const spy: jasmine.Spy = spyOn(ThreeDSecureUtil, 'handleThreeDsV2SavedCardLifecycle').and.returnValue(null);
    threeDSecureService.handleThreeDsV2SavedCardLifecycle(TOKENIZE_REQUEST, CARD_BIN);

    expect(spy).toHaveBeenCalledWith({
      tokenizeRequest: TOKENIZE_REQUEST,
      brandsToDeviceFingerprint: THREE_DS_CONFIG.brandsToDeviceFingerprint,
      clientInfo: CLIENT_INFO,
      apiKey: API_KEY,
      environment: ENVIRONMENT,
      cardBin: CARD_BIN,
    });
  });
});

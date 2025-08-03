import { TestBed } from '@angular/core/testing';

import { ApiService } from './api.service';
import { ConfigService } from './config.service';
import { SetupConfigProvider } from './setup-config.provider';
import { ThreatMatrixService } from './threat-matrix.service';

describe('ThreatMatrixService', () => {
  let threatMatrixService: ThreatMatrixService;
  let apiServiceStub = {
    request: () => {}
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ThreatMatrixService,
        { provide: SetupConfigProvider, useValue: {} },
        { provide: ApiService, useValue: apiServiceStub },
        ConfigService
      ]
    });
    threatMatrixService = TestBed.get(ThreatMatrixService);
  });

  it('getThreatMatrixOrgId should make an api call having the api key assigned to a customer header', () => {
    const apiServiceSpy = spyOn(TestBed.get(ApiService), 'request');
    const setupConfigProvider: SetupConfigProvider =
      TestBed.get(SetupConfigProvider);
    const configService: ConfigService = TestBed.get(ConfigService);
    setupConfigProvider.apiKey = 'TEST-KEY';
    threatMatrixService.getThreatMatrixOrgId();
    expect(apiServiceSpy).toHaveBeenCalledWith({
      url: configService.URLS.GET_THREAT_MATRIX_ORG_ID,
      method: 'GET',
      headers: {
        'X-Paysafe-Credentials': 'Basic ' + setupConfigProvider.apiKey
      }
    });
  });
});

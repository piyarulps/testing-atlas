import { Injectable } from '@angular/core';

import { ApiService } from './api.service';
import { ConfigService } from './config.service';
import { SetupConfigProvider } from './setup-config.provider';

@Injectable()
export class ThreatMatrixService {
  constructor(
    private apiService: ApiService,
    private configService: ConfigService,
    private setupConfigProvider: SetupConfigProvider
  ) {}

  getThreatMatrixOrgId() {
    const headers = {
      'X-Paysafe-Credentials': 'Basic ' + this.setupConfigProvider.apiKey
    };
    return this.apiService.request({
      url: this.configService.URLS.GET_THREAT_MATRIX_ORG_ID,
      method: 'GET',
      headers
    });
  }
}

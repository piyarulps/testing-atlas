import { ApiService } from './api.service';
import { ConfigService } from './config.service';

import { inject, TestBed } from '@angular/core/testing';
import { WhitelabellingService } from './whitelabelling.service';

describe('Service: Whitelabelling', () => {
  let apiServiceSpy: any;
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        WhitelabellingService,
        { provide: ApiService, useValue: apiServiceSpy },
        ConfigService
      ]
    });
  });

  it('should ...', inject(
    [WhitelabellingService],
    (service: WhitelabellingService) => {
      expect(service).toBeTruthy();
    }
  ));
});

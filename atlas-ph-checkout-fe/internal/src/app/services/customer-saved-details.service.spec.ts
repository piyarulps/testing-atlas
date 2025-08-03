import { TestBed } from '@angular/core/testing';
import { ApiService } from './api.service';
import { ConfigService } from './config.service';
import { CustomerSavedDetailsService } from './customer-saved-details.service';

describe('CustomerSavedDetailsService', () => {
  let apiServiceSpy: any;

  beforeEach(() => {
    apiServiceSpy = jasmine.createSpyObj('ApiService', ['request']);
    TestBed.configureTestingModule({
      providers: [
        CustomerSavedDetailsService,
        { provide: ApiService, useValue: apiServiceSpy },
        ConfigService
      ]
    });
    TestBed.get(ConfigService).setEnvironmentUrl('');
  });

  it('should call api request for valid customer Id', () => {
    TestBed.get(CustomerSavedDetailsService).getCustomerDetails(
      'validCustomerId'
    );
    expect(apiServiceSpy.request).toHaveBeenCalled();
  });
});

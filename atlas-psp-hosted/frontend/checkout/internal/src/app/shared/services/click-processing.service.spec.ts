import { ClickProcessingService } from 'internal/src/app/shared/services/click-processing.service';
import { Router } from '@angular/router';
import { TestBed } from '@angular/core/testing';

describe('[UNIT TEST] ClickProcessingService.', () => {
  let clickProcessingService: ClickProcessingService;
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ClickProcessingService, { provide: Router, useValue: jasmine.createSpyObj('Router', ['dummy']) }],
    }).compileComponents();

    clickProcessingService = TestBed.get(ClickProcessingService);
    router = TestBed.get(Router);
  });

  // I guess this is a coverage test...
  it('should invoke callback for the correct url', (done: DoneFn) => {
    (router as any).url = '/directdebit';
    clickProcessingService.onPayButtonClick(() => {
      fail("Should invoke '/cards' callback");
    });
    (router as any).url = '/cards';
    clickProcessingService.onPayButtonClick(() => {
      expect((router as any).url).toBe('/cards');
      done();
    });
    clickProcessingService.processClick();
  });
});

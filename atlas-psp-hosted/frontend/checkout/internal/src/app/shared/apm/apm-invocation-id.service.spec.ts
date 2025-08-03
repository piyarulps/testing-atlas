import { ApmInvocationIdService } from 'internal/src/app/shared/apm/apm-invocation-id.service';
import { TestBed } from '@angular/core/testing';

describe('[UNIT TEST] ApmInvocationIdService.', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ApmInvocationIdService],
    });
  });

  it('should generate new token', () => {
    const service: ApmInvocationIdService = TestBed.get(ApmInvocationIdService);

    const firstId: string = service.generateNew();
    const secondId: string = service.generateNew();

    expect(firstId).toBeDefined();
    expect(secondId).toBeDefined();
    expect(firstId).not.toBe(secondId);
  });

  it('should use existing token', () => {
    const service: ApmInvocationIdService = TestBed.get(ApmInvocationIdService);

    const firstId: string = service.generateNew();
    const secondId: string = service.useExisting();

    expect(firstId).toBeDefined();
    expect(secondId).toBeDefined();
    expect(firstId).toBe(secondId);
  });
});

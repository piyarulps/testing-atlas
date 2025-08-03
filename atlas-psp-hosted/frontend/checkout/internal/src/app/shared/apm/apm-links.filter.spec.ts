import { ApmLink } from 'internal/src/app/shared/apm/apm.model';
import { apmLinksFilter } from 'internal/src/app/shared/apm/apm-links.filter';
import { fakeAsync, flushMicrotasks } from '@angular/core/testing';

describe('[UNIT TEST] ApmInvocationIdService.', () => {
  const links: ApmLink[] = [
    {
      rel: 'redirect_payment',
      href: 'http://redirect_link',
    },
    {
      rel: 'self',
      href: 'http://self_link',
    },
  ];

  it('should fail if link is not found', fakeAsync(() => {
    const invalidLinks: ApmLink[] = [
      {
        rel: 'invalid_rel',
        href: 'http://sample_link',
      },
    ];

    let error;
    apmLinksFilter.filterSelf(invalidLinks).subscribe(null, () => {
      error = {};
      return error;
    });
    flushMicrotasks();

    expect(error).toBeDefined();
  }));

  it('should return self link', (done: DoneFn) => {
    apmLinksFilter.filterSelf(links).subscribe((link: any) => {
      expect(link.href).toBe('http://self_link');
      done();
    });
  });

  it('should return redirect link', (done: DoneFn) => {
    apmLinksFilter.filterRedirect(links).subscribe((link: any) => {
      expect(link.href).toBe('http://redirect_link');
      done();
    });
  });
});

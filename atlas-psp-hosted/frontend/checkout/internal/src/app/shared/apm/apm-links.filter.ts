import { ApmLink } from 'internal/src/app/shared/apm/apm.model';
import { Observable, from as observableFromPromise } from 'rxjs';

export namespace apmLinksFilter {
  export function filterSelf(links: ApmLink[]): Observable<ApmLink> {
    return filter(links, 'self');
  }

  export function filterRedirect(links: ApmLink[]): Observable<ApmLink> {
    return filter(links, 'redirect_payment');
  }

  function filter(links: ApmLink[], rel: string): Observable<ApmLink> {
    const promise: Promise<ApmLink> = new Promise<ApmLink>(
      (resolve: (value?: ApmLink | PromiseLike<ApmLink>) => void, reject: (reason?: any) => void): void => {
        const filteredLinks: ApmLink[] = links.filter((link: ApmLink) =>
          link.rel === rel);
        if (filteredLinks.length > 0) {
          resolve(filteredLinks[0]);
        } else {
          reject();
        }
      },
    );
    return observableFromPromise(promise);
  }
}

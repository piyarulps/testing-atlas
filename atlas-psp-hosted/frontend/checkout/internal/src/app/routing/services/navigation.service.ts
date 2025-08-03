import { filter } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { Route } from 'internal/src/app/routing/routing';
import { NavigationEnd, Router } from '@angular/router';

@Injectable()
export class NavigationService {
  currentPaymentMethodComponent: string;

  paymentMethodComponentStates: Map<string, string> = new Map<string, string>();

  private callbacks: { [key: string]: () => void } = {};

  private navigationHistory: Array<string> = new Array<string>();

  constructor(private router: Router) {}

  navigate = async (path: string): Promise<boolean> => {
    const result = await this.router.navigate([path], { replaceUrl: true });
    if (result) {
      this.navigationHistory.push(path);
      if (this.callbacks[path]) {
        this.callbacks[path]();
      }
      if (path !== Route.PAYMENT_RESULT) {
        this.paymentMethodComponentStates.set(this.currentPaymentMethodComponent, path);
      }
    }
    return result;
  };

  navigateBack = (): Promise<boolean> => {
    const currentUrl: string = this.navigationHistory.pop();
    let backUrl = this.router.url === `/${currentUrl}` ? this.navigationHistory.pop() : currentUrl;
    const parentRoute: string = currentUrl.substring(0, currentUrl.lastIndexOf('/'));
    backUrl = parentRoute || backUrl;
    return this.navigate(backUrl);
  };

  canNavigateBack = (path: string): boolean =>
    !!(path && path.substring(0, path.lastIndexOf('/')));

  getPreviousRoute = (): string =>
    this.navigationHistory[this.navigationHistory.length - 2];

  subscribeForNavigationEnd = (callback: (path: string) => void): void => {
    this.router.events.pipe(filter((e: any) =>
      e instanceof NavigationEnd)).subscribe((event: NavigationEnd) => {
      callback(event.url.replace(/^\//, ''));
    });
  };

  subscribeForCurrentRouteNavigation = (callback: () => void): void => {
    this.callbacks[this.router.url.substring(1)] = callback;
  };
}

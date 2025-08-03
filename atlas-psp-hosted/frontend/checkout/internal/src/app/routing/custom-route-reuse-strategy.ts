import { ActivatedRouteSnapshot, DetachedRouteHandle, RouteReuseStrategy } from '@angular/router';

export class CustomRouteReuseStrategy implements RouteReuseStrategy {
  handlers: { [key: string]: DetachedRouteHandle } = {};

  shouldDetach = (route: ActivatedRouteSnapshot): boolean => {
    if (!route.routeConfig || route.routeConfig.loadChildren) {
      return false;
    }
    return true;
  };

  store = (route: ActivatedRouteSnapshot, handle: DetachedRouteHandle): void => {
    const key: string = this.calcKey(route);
    this.handlers[key] = handle;
  };

  shouldAttach = (route: ActivatedRouteSnapshot): boolean => {
    const key: string = this.calcKey(route);
    return !!route.routeConfig && !!this.handlers[key];
  };

  retrieve = (route: ActivatedRouteSnapshot): DetachedRouteHandle => {
    if (!route.routeConfig) {
      return null;
    }
    const key: string = this.calcKey(route);
    return this.handlers[key];
  };

  shouldReuseRoute = (future: ActivatedRouteSnapshot, curr: ActivatedRouteSnapshot): boolean => {
    const furtureKey: string = this.calcKey(future);
    const currentKey: string = this.calcKey(curr);
    return furtureKey === currentKey;
  };

  private routeToUrl = (route: ActivatedRouteSnapshot): string => {
    if (route.url) {
      if (route.url.length) {
        return route.url.join('/');
      }
      if (typeof route.component === 'function') {
        return `[${route.component.name}]`;
      }
      if (typeof route.component === 'string') {
        return `[${route.component}]`;
      }
      return '[null]';
    }
    return '(null)';
  };

  private calcKey = (route: ActivatedRouteSnapshot): string => {
    let next = route;
    let url = route.pathFromRoot.map((it: ActivatedRouteSnapshot) =>
      this.routeToUrl(it)).join('/');
    while (next.firstChild) {
      next = next.firstChild;
      url += `/${this.routeToUrl(next)}`;
    }
    return url;
  };
}

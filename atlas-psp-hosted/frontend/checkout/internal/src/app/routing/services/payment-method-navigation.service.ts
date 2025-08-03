import { Injectable } from '@angular/core';
import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { Route } from 'internal/src/app/routing/routing';
import { ROUTES } from 'internal/src/app/routing/app-routing';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { ActivatedRoute, Route as AngularRoute, RouterOutlet } from '@angular/router';
import { CheckoutFormState, ModalStateService } from 'internal/src/app/shared/services/modal-state.service';

@Injectable()
export class PaymentMethodNavigationService {
  private paymentMethodNavigations: Map<string, Function> = new Map<string, Function>();

  constructor(
    private navigation: NavigationService,
    private setupConfig: SetupConfigProvider,
    private modalStateService: ModalStateService,
  ) {
    this.createNavigationHandlers();
  }

  navigatePaymentMethod = (path: string): Promise<boolean> => {
    const navigation: Function = this.paymentMethodNavigations.get(path);
    if (navigation) {
      return navigation(path);
    }
    return this.navigation.navigate(path);
  };

  slideBack = (): void => {
    this.navigation.navigateBack();
  };

  getRoutingOrder = (routerOutlet: RouterOutlet): number => {
    const savedCardsTryAgainState: string = CheckoutFormState.FAILURE_RESULT_SAVED_CARDS_TRY_AGAIN;
    if (
      this.modalStateService.checkoutFormState === savedCardsTryAgainState
      && routerOutlet.activatedRoute.routeConfig.path === Route.PAYMENT_RESULT
    ) {
      return this.getPreviousRouteOrder() + 1;
    }

    const rootOrder: any = routerOutlet.activatedRouteData.order;
    if (!routerOutlet.isActivated || !routerOutlet.activatedRoute.routeConfig.children) {
      return rootOrder;
    }

    return this.getChildRouteOrder(routerOutlet.activatedRoute, rootOrder);
  };

  private getPreviousRouteOrder = (): number => {
    const previousRoute: string = this.navigation.getPreviousRoute();
    const routeUrls: string[] = previousRoute.split('/').filter((el: string) =>
      el !== '');
    let currentRoute: any = ROUTES;
    routeUrls.forEach((path: string) => {
      const routes: AngularRoute[] = currentRoute.children ? currentRoute.children : currentRoute;
      [currentRoute] = routes.filter((route: AngularRoute) =>
        route.path === path);
    });
    return currentRoute.data.order;
  };

  private getChildRouteOrder = (activatedRoute: ActivatedRoute, defaultOrder: string): number => {
    // eslint-disable-next-line
    const { url } = (activatedRoute as any).snapshot._routerState;
    const routeUrls: string[] = url
      .split('/')
      .filter((el: string) =>
        el !== '' && el !== activatedRoute.routeConfig.path);

    let currentRouteConfig = activatedRoute.routeConfig;
    routeUrls.forEach((path: string) => {
      currentRouteConfig = currentRouteConfig.children.find((x: AngularRoute) =>
        x.path === path);
    });

    return !currentRouteConfig ? defaultOrder : currentRouteConfig.data.order;
  };

  private createNavigationHandlers = (): void => {
    const cardNavigation: Function = (path: string): Promise<boolean> => {
      const cardsUrl: string = this.navigation.paymentMethodComponentStates.get(Route.CARDS);
      if (cardsUrl) {
        return this.navigation.navigate(cardsUrl);
      }
      if (this.savedCardsPresent()) {
        return this.navigation.navigate(Route.SAVED_CARDS);
      }
      return this.navigation.navigate(path);
    };
    const directDebitNavigation: Function = (path: string): Promise<boolean> => {
      const directDebitUrl: string = this.navigation.paymentMethodComponentStates.get(
        Route.DIRECT_DEBIT_BILLING_ADDRESS,
      );
      return directDebitUrl ? this.navigation.navigate(directDebitUrl) : this.navigation.navigate(path);
    };

    this.paymentMethodNavigations.set(Route.CARDS, cardNavigation);
    this.paymentMethodNavigations.set(Route.DIRECT_DEBIT_BILLING_ADDRESS, directDebitNavigation);
  };

  private savedCardsPresent = (): boolean =>
    this.setupConfig.savedCards && this.setupConfig.savedCards.length > 0;
}

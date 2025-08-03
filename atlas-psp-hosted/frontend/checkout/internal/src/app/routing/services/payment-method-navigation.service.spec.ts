import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { PaymentMethodNavigationService } from 'internal/src/app/routing/services/payment-method-navigation.service';
import { Route } from 'internal/src/app/routing/routing';
import { SavedCard } from 'internal/src/app/shared/models/saved-card';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { CheckoutFormState, ModalStateService } from 'internal/src/app/shared/services/modal-state.service';

describe('[UNIT TEST] PaymentMethodNavigationService.', () => {
  const savedCards: SavedCard[] = [
    {
      lastDigits: '4312',
      cardExpiry: { month: '11', year: '2025' },
      holderName: 'John',
      cardBin: '423456',
      paymentToken: 'SC0t42HQlmUjgwiP',
    },
  ];

  let paymentNavigation: PaymentMethodNavigationService;
  let modalStateService: jasmine.SpyObj<ModalStateService>;
  let navigationService: jasmine.SpyObj<NavigationService>;
  let setupConfig: jasmine.SpyObj<SetupConfigProvider>;

  beforeEach(() => {
    navigationService = jasmine.createSpyObj('NavigationService', ['getPreviousRoute', 'navigate', 'navigateBack']);
    navigationService.paymentMethodComponentStates = new Map<string, string>();
    setupConfig = jasmine.createSpyObj('SetupConfigProvider', ['subscribeForConfigurationReceived']);
    modalStateService = jasmine.createSpyObj('ModalStateService', ['dummy']);
    paymentNavigation = new PaymentMethodNavigationService(navigationService, setupConfig, modalStateService);
  });

  it('should navigate to saved cards when saved cards are present', () => {
    setupConfig.savedCards = savedCards;
    paymentNavigation.navigatePaymentMethod(Route.CARDS);

    expect(navigationService.navigate).toHaveBeenCalledWith(Route.SAVED_CARDS);
  });

  it('should navigate to cards when saved cards are empty', () => {
    setupConfig.savedCards = [];
    paymentNavigation.navigatePaymentMethod(Route.CARDS);

    expect(navigationService.navigate).toHaveBeenCalledWith(Route.CARDS);
  });

  it('should navigate to cards when saved cards are not provided', () => {
    paymentNavigation.navigatePaymentMethod(Route.CARDS);

    expect(navigationService.navigate).toHaveBeenCalledWith(Route.CARDS);
  });

  it('should navigate without payment method navigation handler', () => {
    paymentNavigation.navigatePaymentMethod(Route.PAYPAL);

    expect(navigationService.navigate).toHaveBeenCalledWith(Route.PAYPAL);
  });

  it('should navigate to last cards component state', () => {
    navigationService.paymentMethodComponentStates.set('cards', Route.SAVED_CARD_DELETE);

    paymentNavigation.navigatePaymentMethod(Route.CARDS);

    expect(navigationService.navigate).toHaveBeenCalledWith(Route.SAVED_CARD_DELETE);
  });

  it('should navigate to correct diretdebit path there is no component states', () => {
    paymentNavigation.navigatePaymentMethod(Route.DIRECT_DEBIT_BILLING_ADDRESS);

    expect(navigationService.navigate).toHaveBeenCalledWith(Route.DIRECT_DEBIT_BILLING_ADDRESS);
  });

  it('should navigate to last directdebit component state', () => {
    navigationService.paymentMethodComponentStates.set('directdebit', Route.DIRECT_DEBIT_EFT);

    paymentNavigation.navigatePaymentMethod(Route.DIRECT_DEBIT_BILLING_ADDRESS);

    expect(navigationService.navigate).toHaveBeenCalledWith(Route.DIRECT_DEBIT_EFT);
  });

  describe('[METHOD] getRoutingOrder.', () => {
    let routerOutlet: any;
    beforeEach(() => {
      routerOutlet = {
        isActivated: true,
        activatedRouteData: {
          order: 2,
        },
        activatedRoute: {
          routeConfig: {
            path: 'saved-cards',
            data: { order: 3 },
            children: [
              { path: '', data: { order: 4 } },
              {
                path: 'saved-card-cvv',
                data: { order: 5 },
                children: [
                  { path: '', data: { order: 5 } },
                  { path: 'saved-card-edit', data: { order: 6 } },
                ],
              },
              { path: 'saved-card-delete', data: { order: 7 } },
              { path: 'cards', data: { order: 9 } },
            ],
          },
          snapshot: {
            _routerState: {
              url: 'saved-cards',
            },
          },
        },
      };
    });

    it('should return order bigger than previous when PAYMENT RESULT screen and state is try again', () => {
      routerOutlet.activatedRoute.routeConfig.path = Route.PAYMENT_RESULT;
      modalStateService.checkoutFormState = CheckoutFormState.FAILURE_RESULT_SAVED_CARDS_TRY_AGAIN;
      navigationService.getPreviousRoute.and.returnValue('/saved-cards/saved-card-delete');
      const order: number = paymentNavigation.getRoutingOrder(routerOutlet);
      expect(order).toBe(8);
    });

    it('should return route order when route has no children', () => {
      routerOutlet.activatedRoute.routeConfig.children = undefined;

      const order: number = paymentNavigation.getRoutingOrder(routerOutlet);
      expect(order).toBe(2);
    });

    it('should return route order with children', () => {
      // eslint-disable-next-line
      routerOutlet.activatedRoute.snapshot._routerState.url = '/saved-cards/saved-card-cvv/saved-card-edit';

      const order: number = paymentNavigation.getRoutingOrder(routerOutlet);
      expect(order).toBe(6);
    });

    it('should return parent route order when no child is found', () => {
      // eslint-disable-next-line
      routerOutlet.activatedRoute.snapshot._routerState.url = 'saved-cards/no-child';

      const order: number = paymentNavigation.getRoutingOrder(routerOutlet);
      expect(order).toBe(2);
    });
  });
});

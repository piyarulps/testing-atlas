import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { Observable } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { NavigationEnd, NavigationExtras, Router } from '@angular/router';

describe('[UNIT TEST] NavigationService.', () => {
  let navigationService: NavigationService;
  let routerNavigateSpy: jasmine.Spy;
  let navigationServiceSubscribeForNavigationEndSpy: jasmine.Spy;
  let router: any;

  beforeEach(() => {
    const routerSpy: jasmine.SpyObj<any> = jasmine.createSpyObj('Router', ['navigate', 'url']);
    routerNavigateSpy = routerSpy.navigate;
    TestBed.configureTestingModule({
      providers: [NavigationService, { provide: Router, useValue: routerSpy }],
    }).compileComponents();

    navigationService = TestBed.get(NavigationService);
    router = TestBed.get(Router);
  });

  it('should pass replaceUrl as true in the extras to router navigate function', (done: DoneFn) => {
    router.url = '/directdebit';
    const route = 'selection';
    routerNavigateSpy.and.callFake(
      (commands: any[], extras: NavigationExtras): Promise<boolean> => {
        expect(commands).toEqual([route]);
        expect(extras).toEqual({ replaceUrl: true });
        return new Promise<boolean>((resolve: (value?: boolean | PromiseLike<boolean>) => void): void => {
          resolve(true);
        });
      },
    );

    navigationService.navigate(route).then((resolve: boolean) => {
      expect(navigationService.paymentMethodComponentStates.size).toEqual(1);
      expect(resolve).toBeTruthy();
      done();
    });
  });

  it('should notify any subscribers for route path change', (done: DoneFn) => {
    router.url = '/directdebit';
    router.events = new Observable((observer: any): void => {
      observer.next(new NavigationEnd(0, '/cards', '/cards'));
      observer.complete();
    });

    navigationService.subscribeForNavigationEnd((path: string) => {
      expect(path).toEqual('cards');
      done();
    });

    routerNavigateSpy.and.callFake(
      (): Promise<boolean> =>
        new Promise<boolean>((resolve: (value?: boolean | PromiseLike<boolean>) => void): void => {
          resolve(true);
        }),
    );

    navigationService.navigate('cards');
  });

  it('should not notify any subscribers for route path change if navigation not completed', (done: DoneFn) => {
    navigationServiceSubscribeForNavigationEndSpy = spyOn(navigationService, 'subscribeForNavigationEnd');
    routerNavigateSpy.and.callFake(
      (): Promise<boolean> =>
        new Promise<boolean>((resolve: (value?: boolean | PromiseLike<boolean>) => void): void => {
          resolve(false);
        }),
    );

    navigationService.navigate('directdebit').then(() => {
      expect(navigationService.paymentMethodComponentStates.size).toEqual(0);
      expect(navigationServiceSubscribeForNavigationEndSpy).not.toHaveBeenCalled();
      done();
    });
  });

  it('should save component state', (done: DoneFn) => {
    const route = 'saved-card-edit';
    navigationService.currentPaymentMethodComponent = 'cards';

    routerNavigateSpy.and.callFake(
      (): Promise<boolean> =>
        new Promise<boolean>((resolve: (value?: boolean | PromiseLike<boolean>) => void): void => {
          resolve(true);
        }),
    );

    navigationService.navigate(route).then((resolve: boolean) => {
      expect(resolve).toBeTruthy();
      expect(navigationService.paymentMethodComponentStates.size).toEqual(1);
      expect(navigationService.paymentMethodComponentStates.get('cards')).toEqual(route);
      done();
    });
  });

  it('should not save component state', (done: DoneFn) => {
    const route = 'payment-result';
    navigationService.currentPaymentMethodComponent = 'cards';

    routerNavigateSpy.and.callFake(
      (): Promise<boolean> =>
        new Promise<boolean>((resolve: (value?: boolean | PromiseLike<boolean>) => void): void => {
          resolve(true);
        }),
    );

    navigationService.navigate(route).then((resolve: boolean) => {
      expect(resolve).toBeTruthy();
      expect(navigationService.paymentMethodComponentStates.size).toEqual(0);
      done();
    });
  });
});

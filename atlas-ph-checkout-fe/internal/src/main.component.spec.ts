import { NO_ERRORS_SCHEMA } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { routes, SKINS } from './main-routes';
import { MainComponent } from './main.component';
import { WindowService } from './services/window.service';

describe('MainComponent', () => {
  let fixture: ComponentFixture<MainComponent>;
  let comp: MainComponent;
  let routerStub = {
    config: routes,
    resetConfig: function (config: any[]) {}
  };
  let windowStub = {
    location: {
      search: ''
    }
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [MainComponent],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [
        { provide: Router, useValue: routerStub },
        { provide: WindowService, useValue: windowStub }
      ]
    }).compileComponents();
  }));

  it('Should be defined', () => {
    fixture = TestBed.createComponent(MainComponent);
    comp = fixture.componentInstance;
    expect(comp).toBeDefined();
  });

  it(`should reset router config so
   that it loads default skin in case of skin query param absence`, () => {
    const router: Router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'resetConfig');
    fixture = TestBed.createComponent(MainComponent);
    comp = fixture.componentInstance;
    expect(routerSpy.calls.mostRecent().args[0]).toEqual(
      router.config.filter((v) => v.data.skin === SKINS.DEFAULT)
    );
  });

  it(`should reset router config so
    that it loads default skin in case of skin query param value default`, () => {
    const router: Router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'resetConfig');
    const windowService: WindowService = TestBed.get(WindowService);
    windowService.location.search = '?skin=default';
    fixture = TestBed.createComponent(MainComponent);
    comp = fixture.componentInstance;
    expect(routerSpy.calls.mostRecent().args[0]).toEqual(
      router.config.filter((v) => v.data.skin === SKINS.DEFAULT)
    );
  });

  it(`should reset router config so
    that it loads default skin in case of skin query param value usgg`, () => {
    const router: Router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'resetConfig');
    const windowService: WindowService = TestBed.get(WindowService);
    windowService.location.search = '?skin=usgg';
    fixture = TestBed.createComponent(MainComponent);
    comp = fixture.componentInstance;
    expect(routerSpy.calls.mostRecent().args[0]).toEqual(
      router.config.filter((v) => v.data.skin === SKINS.DEFAULT)
    );
  });
});

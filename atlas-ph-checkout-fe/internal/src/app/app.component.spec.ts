import { NO_ERRORS_SCHEMA } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of } from 'rxjs';

import { AppComponent } from './app.component';
import { UtilService } from './services/util.service';

import { ConfigService } from './services/config.service';
import { SetupConfigProvider } from './services/setup-config.provider';

let comp: AppComponent;
let fixture: ComponentFixture<AppComponent>;

const routerStub = {
  navigateByUrl: (path: string) => {}
};

const utilServiceStub = {
  getAnalyticsAccountId: () => ''
};

describe('AppComponent', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [],
      declarations: [AppComponent],
      providers: [
        {
          provide: SetupConfigProvider,
          useValue: { configurationReceived$: of({}) }
        },
        {
          provide: Router,
          useValue: routerStub
        },
        ConfigService,
        { provide: UtilService, useValue: utilServiceStub }
      ],
      schemas: [NO_ERRORS_SCHEMA]
    })
      .compileComponents()
      .then(() => {
        fixture = TestBed.createComponent(AppComponent);
        comp = fixture.componentInstance;
        fixture.detectChanges();
      });
  }));

  it('should instantiate the component', () => {
    expect(comp).toBeDefined();
  });
});

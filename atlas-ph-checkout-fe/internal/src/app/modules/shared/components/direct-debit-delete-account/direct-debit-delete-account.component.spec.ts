import { CommonModule } from '@angular/common';
import { DebugElement } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ConfigService } from '../../../../services/config.service';
import { EventService } from '../../../../services/event.service';
import { SetupConfigProvider } from '../../../../services/setup-config.provider';
import { UtilService } from '../../../../services/util.service';
import { click } from '../../../../test-helpers/testing-utils';
import { DirectDebitDeleteAccountComponent } from './direct-debit-delete-account.component';

class MockSetupConfigProvider {
  directDebitType = 'ACH';
}

let comp: DirectDebitDeleteAccountComponent;
let fixture: ComponentFixture<DirectDebitDeleteAccountComponent>;
let debugElement: DebugElement;

describe('Direct Debit Delete Account Component', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [CommonModule, ReactiveFormsModule, TranslateModule.forRoot({})],
      declarations: [DirectDebitDeleteAccountComponent],
      providers: [
        { provide: SetupConfigProvider, useClass: MockSetupConfigProvider },
        ConfigService,
        UtilService,
        TranslateService,
        EventService
      ]
    })
      .compileComponents()
      .then(() => {
        fixture = TestBed.createComponent(DirectDebitDeleteAccountComponent);
        comp = fixture.componentInstance;
        debugElement = fixture.debugElement;
        fixture.detectChanges();
      })
      .catch((error: any) => {
        console.error(
          'Failed to initialize Test Bed for Edit Direct Debit Component: ' +
            error
        );
      });
  }));

  it('should instantiate the component', () => {
    expect(comp).toBeDefined();
  });

  it('should emit ok on confirm click', () => {
    const emitOkSpy = spyOn(comp.ok, 'emit');
    const payDebugElement = debugElement.queryAll(By.css('button'))[1];
    click(payDebugElement);
    expect(emitOkSpy).toHaveBeenCalled();
  });

  it('should emit cancel on confirm click', () => {
    const emitOkSpy = spyOn(comp.cancel, 'emit');
    const payDebugElement = debugElement.queryAll(By.css('button'))[0];
    click(payDebugElement);
    expect(emitOkSpy).toHaveBeenCalled();
  });
});

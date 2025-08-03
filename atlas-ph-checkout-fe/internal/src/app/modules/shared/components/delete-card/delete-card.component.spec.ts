import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ConfigService } from '../../../../services/config.service';
import { EventService } from './../../../../services/event.service';
import { SetupConfigProvider } from './../../../../services/setup-config.provider';
import { UtilService } from './../../../../services/util.service';
import { DeleteCardComponent } from './delete-card.component';

describe('DeleteCardComponent', () => {
  let comp: DeleteCardComponent;
  let fixture: ComponentFixture<DeleteCardComponent>;
  let setupConfig = {
    locale: 'en_US'
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [DeleteCardComponent],
      imports: [TranslateModule.forRoot({})],
      providers: [
        UtilService,
        TranslateService,
        EventService,
        { provide: SetupConfigProvider, useValue: setupConfig },
        ConfigService
      ]
    })
      .compileComponents()
      .then(() => {
        fixture = TestBed.createComponent(DeleteCardComponent);
        comp = fixture.componentInstance;
        fixture.detectChanges();
      })
      .catch((err) => {
        console.log(`${DeleteCardComponent} is failed with error`, err);
      });
  }));

  it('should instantiate the component', () => {
    expect(comp).toBeDefined();
  });

  it('Confirm delete should emit corrrect output', () => {
    spyOn(comp.ok, 'emit');
    spyOn(comp.cancel, 'emit');
    comp.confirmDelete(true);
    expect(comp.ok.emit).toHaveBeenCalled();
    comp.confirmDelete(false);
    expect(comp.cancel.emit).toHaveBeenCalled();
  });
});

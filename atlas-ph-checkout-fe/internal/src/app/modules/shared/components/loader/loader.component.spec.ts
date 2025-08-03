import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { WhitelabellingService } from './../../../../services/whitelabelling.service';
import { LoaderComponent } from './loader.component';

describe('LoaderComponent', () => {
  let comp: LoaderComponent;
  let fixture: ComponentFixture<LoaderComponent>;

  let whitelabelService = {
    getwhitelabelLoader: () => {}
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [LoaderComponent],
      providers: [
        { provide: WhitelabellingService, useValue: whitelabelService }
      ]
    })
      .compileComponents()
      .catch((err) => {
        console.log(err);
      });
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LoaderComponent);
    comp = fixture.componentInstance;
  });

  it('Should be defined', () => {
    expect(comp).toBeDefined();
  });
});

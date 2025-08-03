import { DebugElement } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { CasinoCardComponent } from './casinocard.component';

const TEST_CASES_FOR = 'CasinoCardComponent';

describe(TEST_CASES_FOR, () => {
  let comp: CasinoCardComponent;
  let fixture: ComponentFixture<CasinoCardComponent>;
  let element: HTMLElement;
  let debugElement: DebugElement;
  const title = 'Casino Card';

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [CasinoCardComponent],
      providers: []
    })
      .compileComponents()
      .then((res) => {
        fixture = TestBed.createComponent(CasinoCardComponent);
        debugElement = fixture.debugElement;
        element = debugElement.nativeElement;
        comp = fixture.componentInstance;
      })
      .catch((err) => {
        console.log(`${TEST_CASES_FOR} is failed with error`, err.stack);
      });
  }));

  it('should be created successfully', () => {
    expect(comp).toBeDefined();
    expect(element.querySelector('h3').textContent).toEqual(title);
  });
});

import { CommonModule } from '@angular/common';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SectionLoaderComponent } from './section-loader.component';

describe('SectionLoaderComponent', () => {
  let comp: SectionLoaderComponent;
  let fixture: ComponentFixture<SectionLoaderComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [CommonModule],
      declarations: [SectionLoaderComponent]
    })
      .compileComponents()
      .catch((err) => {
        console.log(err);
      });
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SectionLoaderComponent);
    comp = fixture.componentInstance;
  });

  it('Should be defined', () => {
    expect(comp).toBeDefined();
  });

  it('Should show loader when asyncLoader property is true', () => {
    comp.asyncLoader = true;
    comp.className = 'tester';
    fixture.detectChanges();
    expect(
      fixture.debugElement.nativeElement.querySelector('.section-loader')
    ).not.toBeNull();
    expect(
      fixture.debugElement.nativeElement
        .querySelector('.section-loader')
        .classList.contains('tester')
    ).toEqual(true);
  });
});

import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { NO_ERRORS_SCHEMA } from '@angular/core';

import { TooltipComponent } from './tooltip.component';

let comp: TooltipComponent;
let fixture: ComponentFixture<TooltipComponent>;

describe('-- TooltipComponent Test Suite --', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [TooltipComponent],
      schemas: [NO_ERRORS_SCHEMA]
    })
      .compileComponents()
      .then(() => {
        fixture = TestBed.createComponent(TooltipComponent);
        comp = fixture.componentInstance;
        comp.placement = 'top';
        comp.content = 'tooltip info';
        comp.ngAfterViewInit();
      });
  }));

  it('Should display', () => {
    comp.show();
    expect(comp.isIn).toBeFalsy();
  });

  it('Should check the placement position', () => {
    expect(comp.placement).toBe('top');
  });

  it('Should check the tooltip content', () => {
    expect(comp.content).toBe('tooltip info');
  });

  it('Should check the top position value ', () => {
    expect(comp.top).toBeDefined();
  });

  it('Should check the left position value ', () => {
    expect(comp.left).toBeDefined();
  });

  it('Should check the In  value ', () => {
    expect(comp.isIn).toBeDefined();
  });

  it('Should check the hostElement  value ', () => {
    expect(comp.hostElement).toBeUndefined();
  });
});

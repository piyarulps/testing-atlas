import { Router } from '@angular/router';
import { Component, DebugElement, NO_ERRORS_SCHEMA } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Subject } from 'rxjs';

import { TooltipComponent } from './tooltip.component';
import { TooltipDirective } from './tooltip.directive';

@Component({
  template: `<div class="sample" tooltipPlacement="top"></div>`
})
export class TestComponent {
  tooltipValue = 'tooltip info';
}

let subject$: Subject<any> = new Subject();
let routerStub: any = {
  events: subject$
};

describe('-- TooltipDirective Test Suite --', () => {
  let fixture: ComponentFixture<TestComponent>;
  let de: DebugElement;
  let component: TestComponent;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [TooltipDirective, TestComponent, TooltipComponent],
      providers: [{ provide: Router, useValue: routerStub }],
      schemas: [NO_ERRORS_SCHEMA] // Ignore unknown elements and attributes
    })
      .compileComponents()
      .then(() => {
        fixture = TestBed.createComponent(TestComponent);
        component = fixture.componentInstance;
        de = fixture.debugElement.query(By.directive(TooltipDirective));
        fixture.detectChanges();
      });
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have ps-tooltip class', () => {
    const tooltipDebugElement = fixture.debugElement.query(By.directive(TooltipComponent));
    expect(tooltipDebugElement).toBeDefined();
  });

  it('should have ps-tooltip-inner class', () => {
    const tooltipDebugElement = fixture.debugElement.query(By.directive(TooltipComponent));
    const tooltipInnerElement = tooltipDebugElement.nativeElement.querySelector('.ps-tooltip-inner');
    expect(tooltipInnerElement).toBeDefined();
  });

  it('should remove tooltip after mouse leave', () => {
    de.triggerEventHandler('mouseenter', null);
    fixture.detectChanges();

    de.triggerEventHandler('mouseleave', null);
    fixture.detectChanges();

    const postVal = fixture.debugElement.query(By.directive(TooltipComponent));
    expect(postVal).toBeNull();
  });
});
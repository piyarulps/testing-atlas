import { CommonModule } from '@angular/common';
import { DebugElement } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { EventService } from '../../../../services/event.service';
import { IntervalService } from '../../../../services/interval.service';
import { UtilService } from '../../../../services/util.service';
import { click } from '../../../../test-helpers/testing-utils';
import { WindowIdleCheckerComponent } from './window-idle-checker.component';

class MockIntervalService {
  callback: any;

  clearInterval = () => {};

  setInterval(callback: () => void, time: number): void {
    this.callback = callback;
  }

  tick() {
    this.callback();
  }
}

describe('Window Idle Checker Component', () => {
  let fixture: ComponentFixture<WindowIdleCheckerComponent>;
  let comp: WindowIdleCheckerComponent;
  let debugElement: DebugElement;
  let intervalService: MockIntervalService = new MockIntervalService();
  let setIntervalSpy: jasmine.Spy;
  let clearIntervalSpy: jasmine.Spy;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [CommonModule],
      declarations: [WindowIdleCheckerComponent],
      providers: [UtilService, EventService]
    })
      .overrideComponent(WindowIdleCheckerComponent, {
        set: {
          providers: [{ provide: IntervalService, useValue: intervalService }]
        }
      })
      .compileComponents()
      .then(() => {
        fixture = TestBed.createComponent(WindowIdleCheckerComponent);
        comp = fixture.componentInstance;
        debugElement = fixture.debugElement;
        setIntervalSpy = spyOn(
          intervalService,
          'setInterval'
        ).and.callThrough();
        clearIntervalSpy = spyOn(
          intervalService,
          'clearInterval'
        ).and.callThrough();
      })
      .catch((error: any) => {
        console.error(
          'Error while creating Testbed for Window Idle Checker Component: ' +
            error
        );
      });
  }));

  it('should instantiate the component', () => {
    expect(comp).toBeDefined();
  });

  it('should start the timer on inactivity', () => {
    fixture.detectChanges();
    tick(1);
    expect(comp.idleCounterInSeconds).toEqual(1);
    expect(setIntervalSpy).toHaveBeenCalledWith(jasmine.any(Function), 1000);
  });

  it('should show correct countdown text after 10 minutes of inactivity have passed', () => {
    fixture.detectChanges();
    tick(601);
    expect(comp.idleCounterInSeconds).toEqual(601);
    fixture.detectChanges();
    let countDownTextDebugElement = debugElement.queryAll(By.css('h2'))[0];
    expect(
      countDownTextDebugElement.nativeElement.innerText.toString()
    ).toEqual('Your session will expire in 04 : 59 minutes');
  });

  it('should show the timer expiry warning after 10 minutes', () => {
    fixture.detectChanges();
    expect(
      debugElement.query(By.css('div.popup-confirmation-container'))
    ).toBeNull();
    tick(600);
    fixture.detectChanges();
    expect(comp.showExpiryWarningPopup).toEqual(true);
    expect(
      debugElement.query(By.css('div.popup-confirmation-container'))
    ).not.toBeNull();
  });

  it('should show emit an output event to show the window has expired after 15 minutes of inactivity', () => {
    const outputSpy = spyOn(comp.windowIdleTimeExpired, 'emit');
    fixture.detectChanges();
    expect(outputSpy).not.toHaveBeenCalled();
    tick(901);
    expect(comp.idleCounterInSeconds).toEqual(901);
    expect(clearIntervalSpy).toHaveBeenCalled();
    expect(outputSpy).toHaveBeenCalledWith(true);
  });

  it('should reset the idle timer on a mouse click if popup is not shown', () => {
    fixture.detectChanges();
    tick(100);
    expect(comp.idleCounterInSeconds).toEqual(100);
    document.body.click();
    fixture.detectChanges();
    expect(comp.idleCounterInSeconds).toEqual(0);
  });

  it('should reset the idle timer on a key press if popup is not shown', () => {
    fixture.detectChanges();
    tick(100);
    expect(comp.idleCounterInSeconds).toEqual(100);
    const event = new Event('keypress', { bubbles: true, cancelable: true });
    document.dispatchEvent(event);
    fixture.detectChanges();
    expect(comp.idleCounterInSeconds).toEqual(0);
  });

  it('should reset the idle timer on moving the mouse if popup is not shown', () => {
    fixture.detectChanges();
    tick(100);
    expect(comp.idleCounterInSeconds).toEqual(100);
    const event = new Event('mousemove', { bubbles: true, cancelable: true });
    document.dispatchEvent(event);
    fixture.detectChanges();
    expect(comp.idleCounterInSeconds).toEqual(0);
  });

  it("shouldn't reset the idle timer on a mouse click if popup is shown", () => {
    fixture.detectChanges();
    tick(601);
    expect(comp.idleCounterInSeconds).toEqual(601);
    document.body.click();
    fixture.detectChanges();
    expect(comp.idleCounterInSeconds).not.toEqual(0);
  });

  it("shouldn't reset the idle timer on a key press if popup is shown", () => {
    fixture.detectChanges();
    tick(601);
    expect(comp.idleCounterInSeconds).toEqual(601);
    const event = new Event('keypress', { bubbles: true, cancelable: true });
    document.dispatchEvent(event);
    fixture.detectChanges();
    expect(comp.idleCounterInSeconds).not.toEqual(0);
  });

  it("shouldn't reset the idle timer on moving the mouse if popup is shown", () => {
    fixture.detectChanges();
    tick(601);
    expect(comp.idleCounterInSeconds).toEqual(601);
    const event = new Event('mousemove', { bubbles: true, cancelable: true });
    document.dispatchEvent(event);
    fixture.detectChanges();
    expect(comp.idleCounterInSeconds).not.toEqual(0);
  });

  it('should reset the timer on clicking Continue in popup', () => {
    fixture.detectChanges();
    tick(601);
    expect(comp.idleCounterInSeconds).toEqual(601);
    fixture.detectChanges();
    click(debugElement.query(By.css('button')));
    fixture.detectChanges();
    expect(comp.idleCounterInSeconds).toEqual(0);
    expect(comp.showExpiryWarningPopup).toEqual(false);
  });

  function tick(noOfTimes: number) {
    for (let i = 0; i < noOfTimes; i++) {
      intervalService.tick();
    }
  }
});

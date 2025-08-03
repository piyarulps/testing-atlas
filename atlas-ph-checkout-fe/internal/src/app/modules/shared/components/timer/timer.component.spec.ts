import { CommonModule } from '@angular/common';
import { DebugElement } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { EventService } from '../../../../services/event.service';
import { IntervalService } from './../../../../services/interval.service';
import { UtilService } from './../../../../services/util.service';
import { TimerComponent } from './timer.component';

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

describe('Timer Component', () => {
  let fixture: ComponentFixture<TimerComponent>;
  let comp: TimerComponent;
  let debugElement: DebugElement;
  let intervalService: MockIntervalService = new MockIntervalService();
  let setIntervalSpy: jasmine.Spy;
  let clearIntervalSpy: jasmine.Spy;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [CommonModule],
      declarations: [TimerComponent],
      providers: [UtilService, EventService]
    })
      .overrideComponent(TimerComponent, {
        set: {
          providers: [{ provide: IntervalService, useValue: intervalService }]
        }
      })
      .compileComponents()
      .then(() => {
        fixture = TestBed.createComponent(TimerComponent);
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

  it('should enable the timer', () => {
    fixture.detectChanges();
    expect(comp.timerEnabled).toEqual(true);
    expect(setIntervalSpy).toHaveBeenCalledWith(jasmine.any(Function), 1000);
  });

  it('should reduce count on passage of time', () => {
    comp.count = 100;
    fixture.detectChanges();
    expect(comp.count).toEqual(
      100,
      'No decrement in time should have happened'
    );
    tick(75);
    expect(comp.count).toEqual(
      25,
      'Time should have been reduced by 75 seconds'
    );
  });

  it('should show the correct time remaining in the UI', () => {
    comp.count = 100;
    comp.visibilityThreshold = 30;
    fixture.detectChanges();
    tick(75);
    fixture.detectChanges();
    expect(
      debugElement.query(By.css('span')).nativeElement.innerText.toString()
    ).toEqual('00 : 25');
  });

  it('should emit event when the timer has expired', () => {
    const outputSpy = spyOn(comp.countdownExpired, 'emit');
    comp.count = 100;
    fixture.detectChanges();
    tick(101);
    expect(outputSpy).toHaveBeenCalledWith(true);
    expect(comp.timerEnabled).toEqual(false);
    expect(clearIntervalSpy).toHaveBeenCalled();
  });

  function tick(noOfTimes: number) {
    for (let i = 0; i < noOfTimes; i++) {
      intervalService.tick();
    }
  }
});

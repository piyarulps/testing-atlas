import { CommonModule } from '@angular/common';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';
import { IntervalService } from '../../../../services/interval.service';
import { NetworkCheckerService } from '../../../../services/network-checker.service';
import { NetworkCheckerComponent } from './network-checker.component';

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

class MockNetworkCheckerService {
  disableConnectivity: boolean = false;
  private networkConnectionLostSubject = new Subject<boolean>();
  networkConnectionLost$ = this.networkConnectionLostSubject.asObservable();

  getTestResource() {
    if (this.disableConnectivity) {
      return throwError(new Error());
    } else {
      return of({});
    }
  }

  isNetworkConnectionLost(indicator: boolean) {
    this.networkConnectionLostSubject.next(indicator);
  }
}

describe('Network Checker Component', () => {
  let fixture: ComponentFixture<NetworkCheckerComponent>;
  let comp: NetworkCheckerComponent;
  let intervalService: MockIntervalService = new MockIntervalService();
  let networkCheckerService: MockNetworkCheckerService =
    new MockNetworkCheckerService();
  let setIntervalSpy: jasmine.Spy;
  let clearIntervalSpy: jasmine.Spy;
  let getTestResourceSpy: jasmine.Spy;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [CommonModule],
      declarations: [NetworkCheckerComponent],
      providers: [
        { provide: NetworkCheckerService, useValue: networkCheckerService }
      ]
    })
      .overrideComponent(NetworkCheckerComponent, {
        set: {
          providers: [{ provide: IntervalService, useValue: intervalService }]
        }
      })
      .compileComponents()
      .then(() => {
        fixture = TestBed.createComponent(NetworkCheckerComponent);
        comp = fixture.componentInstance;
        setIntervalSpy = spyOn(
          intervalService,
          'setInterval'
        ).and.callThrough();
        clearIntervalSpy = spyOn(
          intervalService,
          'clearInterval'
        ).and.callThrough();
        getTestResourceSpy = spyOn(
          networkCheckerService,
          'getTestResource'
        ).and.callThrough();
      })
      .catch((error: any) => {
        console.error(
          'Error while creating Network Checker Component: ' + error
        );
      });
  }));

  it('should instantiate the component', () => {
    expect(comp).toBeDefined();
  });

  it('should initialize the interval to check for network connection', () => {
    fixture.detectChanges();
    expect(setIntervalSpy.calls.count()).toEqual(1);
    expect(setIntervalSpy).toHaveBeenCalledWith(jasmine.any(Function), 10000);
  });

  it('should periodically check for network connection', () => {
    fixture.detectChanges();
    tick(1);
    expect(getTestResourceSpy.calls.count()).toEqual(1);
    tick(500);
    expect(getTestResourceSpy.calls.count()).toEqual(501);
  });

  it('should emit the correct event when network is present', () => {
    const outputSpy = spyOn(comp.isOffline, 'emit');
    fixture.detectChanges();
    tick(1);
    expect(outputSpy.calls.count()).toEqual(1);
    expect(outputSpy.calls.argsFor(0)).toEqual([false]);
  });

  it('should emit the correct event when no network is present', () => {
    networkCheckerService.disableConnectivity = true;
    const outputSpy = spyOn(comp.isOffline, 'emit');
    fixture.detectChanges();
    tick(1);
    expect(outputSpy.calls.count()).toEqual(1);
    expect(outputSpy.calls.argsFor(0)).toEqual([true]);
  });

  it('should clear the periodic interval function on destroying the component', () => {
    fixture.detectChanges();
    comp.ngOnDestroy();
    expect(clearIntervalSpy.calls.count()).toEqual(1);
  });

  it('should emit event when network connection lost is detected during an API call', () => {
    const outputSpy = spyOn(comp.isOffline, 'emit');
    fixture.detectChanges();
    networkCheckerService.isNetworkConnectionLost(true);
    expect(outputSpy.calls.count()).toEqual(1);
    expect(outputSpy.calls.argsFor(0)).toEqual([true]);
  });

  function tick(noOfTimes: number) {
    for (let i = 0; i < noOfTimes; i++) {
      intervalService.tick();
    }
  }
});

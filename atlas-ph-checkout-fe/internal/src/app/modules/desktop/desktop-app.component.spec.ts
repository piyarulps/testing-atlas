import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { CommunicationProvider } from './../../services/communication.provider';
import { DesktopAppComponent } from './desktop-app.component';

let comp: DesktopAppComponent;
let fixture: ComponentFixture<DesktopAppComponent>;
let communicationSpy: any;
let routerSpy: any;

describe('DesktopAppComponent', () => {
  beforeEach(async(() => {
    communicationSpy = jasmine.createSpyObj('CommunicationProvider', [
      'subscribeFlowControlSuccess',
      'subscribeFlowControlFailure'
    ]);
    routerSpy = jasmine.createSpyObj('Router', ['navigate']);
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      declarations: [DesktopAppComponent],
      providers: [
        { provide: CommunicationProvider, useValue: communicationSpy },
        { provide: Router, useValue: routerSpy }
      ]
    })
      .compileComponents()
      .then(() => {
        fixture = TestBed.createComponent(DesktopAppComponent);
        comp = fixture.componentInstance;
        communicationSpy = TestBed.get(CommunicationProvider);
        routerSpy = TestBed.get(Router);

        // mock implementation to trigger callback()
        communicationSpy.subscribeFlowControlFailure.and.callFake(
          (callback: any) => {
            callback();
          }
        );
        communicationSpy.subscribeFlowControlSuccess.and.callFake(
          (callback: any) => {
            callback();
          }
        );

        // prevent router from navigating
        routerSpy.navigate.and.stub();

        fixture.detectChanges();
      });
  }));

  it('should instantiate the component', () => {
    expect(comp).toBeDefined();
  });

  it('should subscribe communication flow control', () => {
    expect(communicationSpy.subscribeFlowControlSuccess).toHaveBeenCalledWith(
      jasmine.any(Function)
    );
    expect(communicationSpy.subscribeFlowControlFailure).toHaveBeenCalledWith(
      jasmine.any(Function)
    );
  });

  it('should route on callback', () => {
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/desktop/success'], {
      queryParams: { customMessage: undefined }
    });
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/desktop/failure'], {
      queryParams: { customMessage: undefined }
    });
  });
});

import { HttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { throwError } from 'rxjs';
import { NetworkCheckerService } from './network-checker.service';

class MockHttpClient {
  sendError: boolean = false;

  head(url: string) {
    if (this.sendError) {
      return throwError({ status: 404 });
    } else {
      return throwError({ status: 200 });
    }
  }
}

describe('Network Checker Service', () => {
  let httpClient: MockHttpClient = new MockHttpClient();
  let networkCheckerService: NetworkCheckerService;

  beforeEach(() => {
    // Observable.prototype.mergeMap = ()
    TestBed.configureTestingModule({
      providers: [
        NetworkCheckerService,
        { provide: HttpClient, useValue: httpClient }
      ]
    });

    networkCheckerService = TestBed.get(NetworkCheckerService);
  });

  it('should only try once if the network call was successful', (done) => {
    networkCheckerService.DELAY_TIME_IN_MILLISECONDS = 0;
    networkCheckerService.getTestResource().subscribe(
      () => {},
      () => {
        expect(true).toEqual(false);
      },
      () => {
        expect(true).toEqual(true);
        done();
      }
    );
  });

  it('should throw error if the network call is not successful', (done) => {
    networkCheckerService.DELAY_TIME_IN_MILLISECONDS = 0;
    httpClient.sendError = true;
    networkCheckerService.getTestResource().subscribe(
      () => {},
      () => {
        expect(true).toEqual(true);
        done();
      },
      () => {
        expect(true).toEqual(false);
      }
    );
  });

  it('should emit events in subscribed stream, when network is lost', (done) => {
    networkCheckerService.networkConnectionLost$.subscribe(() => {
      expect(true).toEqual(true);
      done();
    });
    networkCheckerService.isNetworkConnectionLost(true);
  });
});

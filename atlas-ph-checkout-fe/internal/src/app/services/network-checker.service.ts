import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Subject, of, throwError } from 'rxjs';
import { delay, mergeMap, retryWhen, takeWhile } from 'rxjs/operators';

@Injectable()
export class NetworkCheckerService {
  private readonly RESOURCE_URL: string = '/checkout/v2/network-check.json';
  private readonly NO_OF_RETRIES: number = 2;
  DELAY_TIME_IN_MILLISECONDS: number = 1000;
  private networkConnectionLostSubject = new Subject<boolean>();
  networkConnectionLost$ = this.networkConnectionLostSubject.asObservable();

  constructor(private httpClient: HttpClient) {}

  getTestResource() {
    let retries = this.NO_OF_RETRIES;
    return this.httpClient.head(this.RESOURCE_URL).pipe(
      retryWhen((errors: any) =>
        errors.pipe(
          mergeMap((error: any) => {
            retries--;
            if (retries === -1) {
              return throwError(error);
            }
            return of(error).pipe(delay(this.DELAY_TIME_IN_MILLISECONDS));
          }),
          takeWhile((error: any) => error.status !== 200)
        )
      )
    );
  }

  isNetworkConnectionLost(indicator: boolean) {
    this.networkConnectionLostSubject.next(indicator);
  }
}

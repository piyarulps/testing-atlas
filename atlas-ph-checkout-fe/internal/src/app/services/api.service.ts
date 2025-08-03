import {
  HttpClient,
  HttpHeaders,
  HttpParams,
  HttpRequest,
  HttpResponse
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiErrorHandlerService } from './api-error-handler.service';
import { ConfigService } from './config.service';
import { catchError, filter, map } from 'rxjs/operators';

export interface HttpRequestOptions {
  method: string;
  url: string;
  body?: Object | string;
  params?: { [key: string]: any };
  headers?: { [key: string]: any };
  isAbsoluteUrl?: boolean;
  responseType?: string;
  authRequired?: boolean;
}

@Injectable()
export class ApiService {
  constructor(
    private httpClient: HttpClient,
    private configService: ConfigService,
    private apiErrorHandlerService: ApiErrorHandlerService
  ) {}

  request(options: HttpRequestOptions): Observable<any> {
    options = options || ({} as HttpRequestOptions);
    options.headers = options.headers || {};

    return this.httpClient
      .request(this.prepareRequest(options))
      .pipe(
        filter((v) => v instanceof HttpResponse),
        map((v: HttpResponse<{}>) => v.body),
        catchError((error: any) => {
          return this.apiErrorHandlerService.handleAPIError(error);
        })
      );
  }

  private prepareRequest(options: HttpRequestOptions) {
    let url = options.url;
    const method = options.method;
    const params: HttpParams = new HttpParams(options.params);
    const responseType: any = options.responseType
      ? options.responseType
      : 'json';

    options.authRequired =
      typeof options.authRequired === 'undefined' ? true : options.authRequired;

    if (options.authRequired) {
      options.headers['Authorization'] =
        `Basic ${this.configService.getApiKey()}`;
    }

    Object.keys(options.headers).forEach((headerName) => {
      if (!options.headers[headerName]) {
        delete options.headers[headerName];
      }
    });

    return new HttpRequest(method, url, options.body, {
      params,
      headers: new HttpHeaders(options.headers),
      reportProgress: false,
      responseType
    });
  }
}

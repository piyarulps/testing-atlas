import { HttpClient, HttpResponse } from '@angular/common/http';
import { fakeAsync, tick } from '@angular/core/testing';
import { of } from 'rxjs';
import { ApiService, HttpRequestOptions } from './api.service';
import { ConfigService } from './config.service';

describe('ApiService', () => {
  let service: ApiService;
  let configService;
  let httpClient: any;
  let errorHandler: any;
  const apiKey = 'apiKey';

  beforeEach(() => {
    httpClient = {
      request: function (option: any) {}
    };
    errorHandler = {
      handleAPIError: function (error: any) {}
    };
    configService = new ConfigService();
    service = new ApiService(
      <HttpClient>httpClient,
      configService,
      errorHandler
    );
    configService.setApiKey(apiKey);
  });

  it('request method should return body property of response received', (done) => {
    const options: HttpRequestOptions = {
      url: 'http://url.com',
      method: 'GET'
    };
    const response = {};
    const spy = spyOn(httpClient, 'request');
    spy.and.returnValue(
      of(
        new HttpResponse({
          body: response,
          status: 200
        })
      )
    );
    service.request(options).subscribe((res) => {
      expect(httpClient.request).toHaveBeenCalled();
      expect(res).toEqual(response);
      done();
    });
  });

  it('request method should make request call with apiKey incase of authorization required case', fakeAsync(() => {
    const options: HttpRequestOptions = {
      url: 'http://url.com',
      method: 'GET',
      authRequired: true
    };
    const response = {};
    const spy = spyOn(httpClient, 'request');
    spy.and.returnValue(
      of({
        body: response
      })
    );
    service.request(options);
    tick();
    expect(httpClient.request).toHaveBeenCalled();
    const args = spy.calls.mostRecent().args[0];
    expect(args.headers.get('Authorization')).toEqual(`Basic ${apiKey}`);
  }));

  it('request method should make request call without apiKey incase of authorization not required cases', fakeAsync(() => {
    const options: HttpRequestOptions = {
      url: 'http://url.com',
      method: 'GET',
      authRequired: false
    };
    const response = {};
    const spy = spyOn(httpClient, 'request');
    spy.and.returnValue(
      of({
        body: response
      })
    );
    service.request(options);
    tick();
    expect(httpClient.request).toHaveBeenCalled();
    const args = spy.calls.mostRecent().args[0];
    expect(args.headers.get('Authorization')).toBeNull();
  }));
});

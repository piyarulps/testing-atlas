import { MiddlewareResultMatcher } from './middleware-utils';

export type RequestModel = {
  uri: string;
  headers: { [name: string]: string };
  payload: any;
};

export class MiddlewareResults {
  constructor(private results: Array<RequestModel>) {}

  public extract(): MiddlewareResultMatcher {
    return new MiddlewareResultMatcher(this.results);
  }

  public extractByUri(uriPart: string): any {
    return new MiddlewareResultMatcher(this.results).uriLike(uriPart).exactMatch();
  }

  public extractByPayload(pathProperties: Array<string>, value: any): any {
    return new MiddlewareResultMatcher(this.results).payloadLike(pathProperties, value).exactMatch();
  }
}

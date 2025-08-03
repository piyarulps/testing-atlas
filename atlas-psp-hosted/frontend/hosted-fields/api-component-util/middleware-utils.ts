import { MiddlewareResults, RequestModel } from './middleware-results';

export class MiddlewareResultMatcher {
  constructor(private results: Array<RequestModel>) {}

  uriLike(uriPart: string): MiddlewareResultMatcher {
    return this.reduceResults((result: RequestModel) =>
      result.uri.indexOf(uriPart) !== -1);
  }

  headerLike(name: string, value: string): MiddlewareResultMatcher {
    return this.reduceResults((result: RequestModel) => {
      for (const header in result.headers) {
        if (header === name) {
          return result.headers[header] === value;
        }
        return false;
      }
    });
  }

  payloadLike(pathProperties: Array<string>, value: any): MiddlewareResultMatcher {
    return this.reduceResults((result: RequestModel) => {
      let targetPayload = result.payload;
      for (const property of pathProperties) {
        targetPayload = targetPayload[property];
        if (!(targetPayload)) {
          return false;
        }
      }
      return targetPayload === value;
    });
  }

  exactMatch(): any {
    if (this.results.length === 0) {
      const errorMessage = 'No results found for the criteria';
      console.log(errorMessage);
      throw errorMessage;
    }
    if (this.results.length > 1) {
      const errorMessage = `Multiple results found for the criteria: ${JSON.stringify(this.results, undefined, 2)}`;
      console.log(errorMessage);
      throw errorMessage;
    }
    return this.results[0].payload;
  }

  private reduceResults(matcher: (result: RequestModel) => boolean): MiddlewareResultMatcher {
    const matchingResults = new Array<RequestModel>();
    for (const result of this.results) {
      if (matcher(result)) {
        matchingResults.push(result);
      }
    }
    this.results = matchingResults;
    return this;
  }
}

export function startTracking(callback: () => void): void {
  setTimeout(() => {
    sendMiddlewareRequest(ACTION_START, () =>
      callback());
  }, 200);
}

export function extractRequests(callback: (results: MiddlewareResults) => void): void {
  setTimeout(() => {
    sendMiddlewareRequest(ACTION_EXTRACT, (response: string) =>
      callback(new MiddlewareResults(JSON.parse(response))));
  }, 200);
}

const ACTION_START = 'startTracking';
const ACTION_EXTRACT = 'extractRequests';

function sendMiddlewareRequest(action: string, callback: (response: string) => void): void {
  const xhttp = new XMLHttpRequest();
  xhttp.open('POST', `${window.location.origin}/karmaMiddlewareServices/${action}`, true);
  xhttp.onreadystatechange = (): void => {
    if (xhttp.readyState === 4) {
      callback(xhttp.responseText);
    }
  };
  xhttp.send();
}

import { BasicValidation } from "./basic-validation";

export namespace Ajax {

  import isProvided = BasicValidation.isProvided;

  export interface Callback {
    (status: number, data: any): void;
  }

  export type Headers = { [name: string]: string };

  export function post(url: string, data: string, headers: Headers, callback: Callback): void {
    sendRequest("POST", url, headers, callback, data);
  }

  export function get(url: string, headers: Headers, callback: Callback): void {
    sendRequest("GET", url, headers, callback);
  }

  export function sendRequest(method: string, url: string, headers: Headers, callback: Callback, body?: string) {
    try {
      let xhttp = new XMLHttpRequest();
      xhttp.open(method, url, true);
      xhttp.onreadystatechange = function () {
        if (xhttp.readyState === 4) {
          callback(xhttp.status, xhttp.responseText);
        }
      };
      for (let name in headers) {
        let value = headers[name];
        xhttp.setRequestHeader(name, value);
      }
      xhttp.timeout = 40000;
      xhttp.send(isProvided(body) ? body : undefined);
    } catch (e) {
      if (e && /Access is denied/.test(e.message)) {
        callback(0, undefined);
      } else {
        callback(0, JSON.stringify(e));
      }
    }
  }
}

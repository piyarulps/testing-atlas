import { Ajax } from "../component-lib/ajax";
import { AjaxRequest, RequestData } from "../component-lib/ajax-requests";

describe("Requests Handler", () => {

    const INSTANCE_ID = "instanceId-ThreeDSAuthentication";
    const INSTANCE_CONTEXT = {
      environmentUrl: "https://three-ds-authentication.com/",
      apiKey: "three-ds-apiKey",
      requestBody: {
        card: {
          cardNum: "4111111111111111",
          cardExpiry: {
            month: "10",
            year: "2020"
          },
          cvv: "123"
        },
        clientInfo: {
          correlationId: INSTANCE_ID,
          version: "version",
          invocationId: "invocationId",
          appName: "atlas.js"
        },
      }
    };

    const REQUEST_DATA: RequestData = {
      apiKey: INSTANCE_CONTEXT.apiKey,
      clientInfo: INSTANCE_CONTEXT.requestBody.clientInfo,
      body: {
        card: INSTANCE_CONTEXT.requestBody.card
      }
    };

    const INSTANCE_SMARTROUTING_ID = "123456789";
    const SMARTROUTING_PAYMENT_METHODS_URI = "https://checkout.atlas.com/checkout/";
    const INSTANCE_SMARTROUTING_CONTEXT = {
      environmentUrl: SMARTROUTING_PAYMENT_METHODS_URI,
      apiKey: "smart-routing-apiKey",
      clientInfo: {
        correlationId: INSTANCE_SMARTROUTING_ID,
        version: "1.2.0",
        invocationId: "invocationId",
        appName: "atlas.js"
      }
    };
    const REQUEST_SMARTROUTING_DATA: RequestData = {
      apiKey: INSTANCE_SMARTROUTING_CONTEXT.apiKey,
      clientInfo: INSTANCE_SMARTROUTING_CONTEXT.clientInfo
    };

    let ajaxPostSpy: jasmine.Spy;
    let ajaxGetSpy: jasmine.Spy;

    beforeEach(() => {
      ajaxPostSpy = spyOn(Ajax, "post").and.stub();
      ajaxGetSpy = spyOn(Ajax, "get").and.stub();
    });

    it("should invoke post request with correct url", (done: DoneFn) => {
      let expectedUrl = INSTANCE_CONTEXT.environmentUrl + "hosted/v1/api/tokens";

      ajaxPostSpy.and.callFake((url: string, request: any, headers: Ajax.Headers, callback: Function) => {
        expect(url).toEqual(expectedUrl);
        done();
      });

      AjaxRequest.send(expectedUrl, REQUEST_DATA, undefined, undefined);
    });

    it("should invoke get request with correct url", (done: DoneFn) => {
      let expectedUrl = INSTANCE_SMARTROUTING_CONTEXT.environmentUrl + "api/v1/paymentmethods";

      ajaxGetSpy.and.callFake((url: string, headers: Ajax.Headers, callback: Function) => {
        expect(url).toEqual(expectedUrl);
        done();
      });

      AjaxRequest.get(expectedUrl, REQUEST_DATA, undefined, undefined);
    });

    it("should invoke post request with correct request body", (done: DoneFn) => {
      ajaxPostSpy.and.callFake((url: string, request: string, headers: Ajax.Headers, callback: Function) => {
        expect(request).toEqual(JSON.stringify(INSTANCE_CONTEXT.requestBody));
        done();
      });

      AjaxRequest.send(undefined, REQUEST_DATA, undefined, undefined);
    });

    it("should invoke post request with correct request headers", (done: DoneFn) => {
      let expectedHeaders: Ajax.Headers = {
        "correlationId": INSTANCE_ID,
        "X-Paysafe-Credentials": "Basic " + INSTANCE_CONTEXT.apiKey,
        "Content-Type": "application/json"
      };

      ajaxPostSpy.and.callFake((url: string, request: string, headers: Ajax.Headers, callback: Function) => {
        expect(headers).toEqual(expectedHeaders);
        done();
      });

      AjaxRequest.send(undefined, REQUEST_DATA, undefined, undefined);
    });

    it("should invoke post request with payment headers", (done: DoneFn) => {
      let expectedHeaders: Ajax.Headers = {
        "correlationId": INSTANCE_ID,
        "X-Paysafe-Credentials": "Basic " + INSTANCE_CONTEXT.apiKey,
        "Content-Type": "application/json",
        "Payment-Method-Headers": JSON.stringify({
          simulator: "EXTERNAL",
          custom: "custom"
        }),
      };

      ajaxPostSpy.and.callFake((url: string, request: string, headers: Ajax.Headers) => {
        expect(headers).toEqual(expectedHeaders);
        done();
      });

      let requestData = REQUEST_DATA;
      requestData.clientInfo.paymentMethodHeaders = JSON.stringify({
        simulator: "EXTERNAL",
        custom: "custom"
      });
      AjaxRequest.send(undefined, requestData, undefined, undefined);
    });

    it("should invoke get request with correct request headers", (done: DoneFn) => {
      let expectedHeaders: Ajax.Headers = {
        "correlationId": INSTANCE_SMARTROUTING_ID,
        "X-Paysafe-Credentials": "Basic " + INSTANCE_SMARTROUTING_CONTEXT.apiKey,
        "X-App-Version": INSTANCE_SMARTROUTING_CONTEXT.clientInfo.version,
        "invocationId": "invocationId"
      };

      ajaxGetSpy.and.callFake((url: string, headers: Ajax.Headers, callback: Function) => {
        expect(headers).toEqual(expectedHeaders);
        done();
      });

      AjaxRequest.get(undefined, REQUEST_SMARTROUTING_DATA, undefined, undefined);
    });

    it("should invoke get request with payment headers", (done: DoneFn) => {
      let expectedHeaders: Ajax.Headers = {
        "correlationId": INSTANCE_SMARTROUTING_ID,
        "X-Paysafe-Credentials": "Basic " + INSTANCE_SMARTROUTING_CONTEXT.apiKey,
        "X-App-Version": INSTANCE_SMARTROUTING_CONTEXT.clientInfo.version,
        "invocationId": "invocationId",
        "Payment-Method-Headers": JSON.stringify({
          simulator: "EXTERNAL",
          custom: "custom"
        }),
      };

      ajaxGetSpy.and.callFake((url: string, headers: Ajax.Headers, callback: Function) => {
        expect(headers).toEqual(expectedHeaders);
        done();
      });

      let expectedRequest = REQUEST_SMARTROUTING_DATA;
      expectedRequest.clientInfo.paymentMethodHeaders = JSON.stringify({
        simulator: "EXTERNAL",
        custom: "custom"
      });
      AjaxRequest.get(undefined, expectedRequest, undefined, undefined);
    });

    it("should invoke post request with callback function", (done: DoneFn) => {
      ajaxPostSpy.and.callFake((url: string, request: string, headers: Ajax.Headers, callback: Function) => {
        expect(callback).toEqual(jasmine.any(Function));
        done();
      });

      AjaxRequest.send(undefined, REQUEST_DATA, undefined, undefined);
    });

    it("should invoke get request with callback function", (done: DoneFn) => {
      ajaxGetSpy.and.callFake((url: string, headers: Ajax.Headers, callback: Function) => {
        expect(callback).toEqual(jasmine.any(Function));
        done();
      });

      AjaxRequest.get(undefined, REQUEST_SMARTROUTING_DATA, undefined, undefined);
    });

    it("should invoke with success callback successful response payment token",
       (done: DoneFn) => {
         let response = {
           paymentToken: "three-DS-token",
           additionalData: "..."
         };

         ajaxPostSpy.and.callFake((url: string, request: string, headers: Ajax.Headers, callback: Function) => {
           callback(200, JSON.stringify(response));
         });

         AjaxRequest.send(undefined, REQUEST_DATA, (errorResponse, data, status) => {
              fail("error callback invoked");
            }, (data) => {
              expect(data).toEqual(response);
              done();
            }
         );
    });

    it("should invoke success callback on successful response without payment token", (done: DoneFn) => {
      let response = {
        threeDSecure: {
          id: "123",
          acsURL: "https://example.com/",
          paReq: "dsafsdv..12sds"
        }
      };

      ajaxPostSpy.and.callFake((url: string, request: string, headers: Ajax.Headers, callback: Function) => {
        callback(200, JSON.stringify(response));
      });

      AjaxRequest.send(undefined, REQUEST_DATA, (errorResponse, data, status) => {
          fail("error callback invoked");
        }, (data) => {
          expect(data).toEqual(response);
          done();
        }
      );
    });

    for (let testStatus of [200, 201, 202, 203, 204, 205, 206, 207, 208, 226]) {
      it("should invoke success callback on post method for status code: " + testStatus, (done: DoneFn) => {
        let response = {
          paymentToken: "three-DS-token",
          additionalData: "..."
        };

        ajaxPostSpy.and.callFake((url: string, request: string, headers: Ajax.Headers, callback: Function) => {
          callback(testStatus, JSON.stringify(response));
        });

        AjaxRequest.send(undefined, REQUEST_DATA, (errorResponse, data, status) => {
              fail("error callback invoked");
            }, (data, status) => {
              expect(data).toEqual(response);
              expect(testStatus).toEqual(status);
              done();
            }
        );
      });
    }

    for (let testStatus of [200, 201, 202, 203, 204, 205, 206, 207, 208, 226]) {
      it("should invoke success callback on get method for status code: " + testStatus, (done: DoneFn) => {
        let response = [
          {
            paymentMethod: "cards",
            currency: "USD"
          },
          {
            paymentMethod: "directdebit",
            currency: "USD"
          },
          {
            paymentMethod: "interac",
            currency: "USD"
          }
        ];

        ajaxGetSpy.and.callFake((url: string, headers: Ajax.Headers, callback: Function) => {
          callback(testStatus, JSON.stringify(response));
        });

        AjaxRequest.get(undefined, REQUEST_SMARTROUTING_DATA, (errorResponse, data, status) => {
              fail("error callback invoked");
            }, (data, status) => {
              expect(data).toEqual(response);
              expect(testStatus).toEqual(status);
              done();
            }
        );
      });
    }

    it("should invoke error callback on post method with no connection to server error", (done: DoneFn) => {
      ajaxPostSpy.and.callFake((url: string, request: string, headers: Ajax.Headers, callback: Function) => {
        callback(0, undefined);
      });

      AjaxRequest.send(undefined, REQUEST_DATA, (errorResponse, data, status) => {
          expect(errorResponse).toEqual(undefined);
          expect(data).toEqual(undefined);
          expect(status).toEqual(0);
          done();
        }, (data) => {
          fail("success callback invoked");
        }
      );
    });

    it("should invoke error callback on get method with no connection to server error", (done: DoneFn) => {
      ajaxGetSpy.and.callFake((url: string, headers: Ajax.Headers, callback: Function) => {
        callback(0, undefined);
      });

      AjaxRequest.get(undefined, REQUEST_SMARTROUTING_DATA, (errorResponse, data, status) => {
          expect(errorResponse).toEqual(undefined);
          expect(data).toEqual(undefined);
          expect(status).toEqual(0);
          done();
        }, (data) => {
          fail("success callback invoked");
        }
      );
    });

    for (let testStatus of [100, 209, 300, 305, 400, 402, 405, 414, 429, 500, 501, 502]) {
      it("should invoke error callback on post method for status code: " + testStatus, (done: DoneFn) => {
      let response = {
        paymentToken: "three-DS-token",
        additionalData: "..."
      };

      ajaxPostSpy.and.callFake((url: string, request: string, headers: Ajax.Headers, callback: Function) => {
        callback(testStatus, JSON.stringify(response));
      });

      AjaxRequest.send(undefined, REQUEST_DATA, (errorResponse, data, status) => {
            expect(response).toEqual(response);
            expect(status).toEqual(testStatus);
            done();
          }, (data, status) => {
            fail("success callback invoked with status code " + status);
          }
        );
      });
    }

    for (let testStatus of [100, 209, 300, 305, 400, 402, 405, 414, 429, 500, 501, 502]) {
      it("should invoke error callback on get method for status code: " + testStatus, (done: DoneFn) => {
      let response = [
        {
          paymentMethod: "cards",
          currency: "USD"
        },
        {
          paymentMethod: "directdebit",
          currency: "USD"
        },
        {
          paymentMethod: "interac",
          currency: "USD"
        }
      ];

      ajaxGetSpy.and.callFake((url: string, headers: Ajax.Headers, callback: Function) => {
        callback(testStatus, JSON.stringify(response));
      });

      AjaxRequest.get(undefined, REQUEST_SMARTROUTING_DATA, (errorResponse, data, status) => {
            expect(response).toEqual(response);
            expect(status).toEqual(testStatus);
            done();
          }, (data, status) => {
            fail("success callback invoked with status code " + status);
          }
        );
      });
    }

    it("should invoke callback on post method with invalid response error", (done: DoneFn) => {
      ajaxPostSpy.and.callFake((url: string, request: string, headers: Ajax.Headers, callback: Function) => {
        callback(200, "<html></html>");
      });

      AjaxRequest.send(undefined, REQUEST_DATA, (errorResponse, data, status) => {
          expect(errorResponse).toEqual(undefined);
          expect(data).toEqual("<html></html>");
          expect(status).toEqual(200);
          done();
        }, (data) => {
          fail("success callback invoked");
        }
      );
    });

    it("should invoke callback on get method with invalid response error", (done: DoneFn) => {
      ajaxGetSpy.and.callFake((url: string, headers: Ajax.Headers, callback: Function) => {
        callback(200, "<html></html>");
      });

      AjaxRequest.get(undefined, REQUEST_SMARTROUTING_DATA, (errorResponse, data, status) => {
          expect(errorResponse).toEqual(undefined);
          expect(data).toEqual("<html></html>");
          expect(status).toEqual(200);
          done();
        }, (data) => {
          fail("success callback invoked");
        }
      );
    });

    it("should invoke custom ValidationFn for response when it is passed as optional argument", (done: DoneFn) => {
      let response = {
        directDebitPaymentToken: "DD-token"
      };

      ajaxPostSpy.and.callFake((url: string, request: string, headers: Ajax.Headers, callback: Function) => {
        callback(200, JSON.stringify(response));
      });

      AjaxRequest.send(undefined, REQUEST_DATA, (errorResponse, data, status) => {
          fail("error callback invoked");
        }, (data) => {
          expect(data).toEqual(response);
          done();
        }, isResponseValid
      );
    });

    function isResponseValid(response: any): boolean {
      return response.directDebitPaymentToken;
    }
});

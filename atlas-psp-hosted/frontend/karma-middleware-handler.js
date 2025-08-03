const StringDecoder = require("string_decoder").StringDecoder;
const decoder = new StringDecoder("utf8");
const querystring = require("querystring")
const fs = require("fs");

const CVV_ERROR_COMMUNICATING_WITH_SERVER = "900"
const CVV_ERROR_TRANSACTION_DECLINED = "901"
const CVV_ERROR_INVALID_EXPIRY_CVV = "902"
const CVV_ERROR_INVALID_CARD = "903"
const CVV_ERROR_UNPARSABLE_RESPONSE = "904"
const CVV_ERROR_INVALID_CITY = "905"

const CVV_THREE_DS_SUCCESS = "555"
const CVV_THREE_DS_VALIDATION_FAILED = "777"
const CVV_NOT_ENROLLED_CARD = "556"
const CVV_THREE_DS_FAILED = "557"
const CVV_SAVED_CARD = "311"
const CVV_SAVED_CARD_THREE_DS_SUCCESS = "511"
const CVV_NOT_ENROLLED_SAVED_CARD = "956"

const ACCOUNT_NUMBER_SUCCESS = "800000000001"
const ACCOUNT_ID_3DS_V2_ENABLED_MASTERCARD = 123456789

module.exports = {
    requests: [],

    handleResponses: function (request, response) {
        var that = this
        var userAgent = request.headers["user-agent"]
        if (request.originalUrl.indexOf("karmaMiddlewareServices") !== -1) {
            that.processMiddlewareRequest(request, response, userAgent)
        } else if (/^\/no-credit-cards\/(js|checkout)\/common\/credit-cards\.js\/$/.test(request.originalUrl)) {
            response.writeHead(404);
            response.end();
        } else {
          if (request.method === "GET") {
            that.mockResponses(request, response, null)
          } else {
            request.on("data", function (data) {
              var reqData
              if (request.originalUrl === "/acs") {
                reqData = querystring.parse(decoder.write(data))
              } else {
                reqData = JSON.parse(decoder.write(data))
              }
              var requestEntry = {
                uri: request.originalUrl,
                headers: request.headers,
                payload: reqData
              }
              if (that.requests[userAgent]) {
                that.requests[userAgent].push(requestEntry)
              }
              that.mockResponses(request, response, reqData)
            })
          }
        }
    },

    processMiddlewareRequest: function(request, response, userAgent) {
        response.writeHead(200)
        if (request.originalUrl.indexOf("startTracking") !== -1) {
            this.requests[userAgent] = []
            response.end()
        } else if (request.originalUrl.indexOf("extractRequests") !== -1) {
            var requestsContent = JSON.stringify(this.requests[userAgent])
            this.requests[userAgent] = undefined
            response.end(requestsContent)
        } else {
            response.end()
        }
    },

    mockResponses: function (request, response, data) {
        if (request.originalUrl.indexOf("/api/v1/tokenize") !== -1) {
            this.mockTokenizationResponses(request, response, data)
        } else if (request.originalUrl.indexOf("/api/v1/card/tokenize") !== -1) {
          this.mockTokenizationResponses(request, response, data)
        } else if (request.originalUrl.indexOf("/api/v1/directdebit/eft/tokenize") !== -1) {
            this.mockEftTokenizationResponses(request, response, data)
        } else if (request.originalUrl.indexOf("/api/v1/devicefingerprinting") !== -1) {
            this.mockRequestDeviceFingerprinting(request, response, data)
        } else if (request.originalUrl === "/acs") {
            this.mockAcsServerResponse(request, response, data)
        } else if (request.originalUrl.indexOf("/api/v1/three-d-secure/authentications/") !== -1) {
            this.mockAuthenticationResponses(request, response, data)
        } else if (request.originalUrl.indexOf("/api/v1/card/three-d-secure/authentications/") !== -1) {
          this.mockAuthenticationResponses(request, response, data)
        } else if (request.originalUrl.indexOf("/api/v1/paymentmethods/") !== -1) {
            this.mockPaymentMethodsResponses(request, response, data)
        } else if (request.originalUrl.indexOf("checkout/api/v1/details") !== -1) {
            this.mockCheckoutDetailsResponse(request, response, data)
        } else if (request.originalUrl.indexOf("js/api/v1/details") !== -1) {
            this.mockJsDetailsResponse(request, response, data)
        } else if (request.originalUrl.indexOf("/request/api/v1/paymentmethods") !== -1) {
            this.mockRequestPaymentMethodsResponse(request, response, data)
        } else if (request.originalUrl.indexOf("checkout/api/v1/card/update") !== -1) {
            this.mockUpdateSavedCardResponse(request, response, data)
        } else if (request.originalUrl.indexOf("/checkout/api/v1/card/delete") !== -1) {
            this.mockDeleteSavedCardResponse(request, response, data)
        } else {
            response.writeHead(200)
            response.end()
        }
    },
    mockEftTokenizationResponses: function (request, response, data) {
        if (data.accountNumber === ACCOUNT_NUMBER_SUCCESS) {
            response.writeHead(200);
            response.end(JSON.stringify({
                paymentToken: data.transitNumber
            }));
        } else {
            response.writeHead(200);
            response.end()
        }
    },

    mockTokenizationResponses: function (request, response, data) {
        if (data.card.cvv == CVV_ERROR_COMMUNICATING_WITH_SERVER) {
            response.writeHead(401)
            response.end()
        } else if (data.card.cvv == CVV_ERROR_UNPARSABLE_RESPONSE) {
            response.writeHead(200)
            response.end("<html><body>Parse that</body></html>")
        } else if (data.card.cvv == CVV_ERROR_TRANSACTION_DECLINED) {
            response.writeHead(402)
            response.end(JSON.stringify({
                error: {
                    code: "5021",
                    message: "Your transaction request has been declined."
                }
            }))
        } else if (data.card.cvv == CVV_ERROR_INVALID_EXPIRY_CVV) {
            response.writeHead(400)
            response.end(JSON.stringify({
                error: {
                    code: "5068",
                    message: "Either you submitted a request that is missing a mandatory field or the value of a field does not match the format expected.",
                    fieldErrors: [{
                        error: "error string",
                        field: "card.cvv"
                    }, {
                        error: "error string",
                        field: "card.cardExpiry.month"
                    }]
                }
            }))
        } else if (data.card.cvv == CVV_ERROR_INVALID_CARD) {
            response.writeHead(400)
            response.end(JSON.stringify({
                error: {
                    code: "7508",
                    message: "You submitted an invalid card number or brand or combination of card number and brand with your request."
                }
            }))
        } else if (data.card.cvv == CVV_THREE_DS_SUCCESS || data.card.cvv == CVV_THREE_DS_FAILED) {
            var responseBody = {
                card: data.card,
                threeDSecure: {
                    id: "enrollmentId",
                    acsURL: getClientHostname(request.headers.referer) + "/acs",
                    paReq: "paReq"
                }
            }
            response.writeHead(200)
            response.end(JSON.stringify(responseBody))
        } else if (data.card.cvv == CVV_NOT_ENROLLED_CARD) {
            var responseBody = {
                paymentToken: data.card.cardNum,
                card: data.card
            }
            response.writeHead(200)
            response.end(JSON.stringify(responseBody))
        } else if (data.card.cvv == CVV_NOT_ENROLLED_SAVED_CARD) {
            var responseBody = {
                    paymentToken: data.card.paymentToken,
                    card: data.card
                }
                response.writeHead(200)
                response.end(JSON.stringify(responseBody))
        } else if (data.card.cvv == CVV_ERROR_INVALID_CITY) {
            response.writeHead(400)
            response.end(JSON.stringify({
                error: {
                    code: "5068",
                    message: "Either you submitted a request that is missing a mandatory field or the value of a field does not match the format expected.",
                    fieldErrors: [{
                        "field": "billingAddress.city",
                        "error": "size must be between 0 and 40"
                    }]
                }
            }))
        } else if (data.card.cvv == CVV_SAVED_CARD) {
        	var responseBody = {
        		paymentToken: data.card.paymentToken,
                card: data.card
            }
            response.writeHead(200)
            response.end(JSON.stringify(responseBody))
        } else if (data.card.cvv == CVV_SAVED_CARD_THREE_DS_SUCCESS) {
        	var responseBody = {
                card: data.card,
                threeDSecure: {
                    id: "enrollmentId",
                    acsURL: getClientHostname(request.headers.referer) + "/acs",
                    paReq: "paReq"
                }
            }
            response.writeHead(200)
            response.end(JSON.stringify(responseBody))
        } else if (data.card.cvv == CVV_THREE_DS_VALIDATION_FAILED) {
        	response.writeHead(400)
            response.end(JSON.stringify({
                error: {
                    code: "9143",
                    message: "ThreeDS userAccountDetails.addCardAttemptsForLastDay has to be a number between 0 and 999."
                }
            }))
        } else {
            data.paymentToken = data.card.cardNum
            response.writeHead(200)
            response.end(JSON.stringify(data))
        }
    },

    mockAcsServerResponse: function (request, response, data) {
        response.writeHead(200)
        var html = fs.readFileSync("../acs-server-mock.html", "utf8")
        response.end(html)
    },
    mockAuthenticationResponses: function (request, response, data) {
        response.writeHead(200)
        if (data.card.cvv == CVV_THREE_DS_SUCCESS) {
            response.end(JSON.stringify({
                paymentToken: "d33tret4t"
            }))
        } else if (data.card.cvv == CVV_SAVED_CARD_THREE_DS_SUCCESS) {
        	response.end(JSON.stringify({
                paymentToken: data.card.paymentToken
            }))
        } else if (data.card.cvv == CVV_THREE_DS_FAILED) {
            response.end(JSON.stringify({
                error: {
                    code: "9002",
                    displayMessage: "Error communicating with server.",
                    detailedMessage: "Error communicating with server."
                }
            }))
        } else {
            response.end("UNSUPPORTED")
        }
    },
    mockPaymentMethodsResponses: function (request, response, data) {
        response.writeHead(200)
        response.end(JSON.stringify({
          paymentMethods: [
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
          ]
        }))
    },
    mockCheckoutDetailsResponse: function (request, response, data) {
        response.writeHead(200)
        var jsonResponse = {
            paymentMethods: [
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
                  currency: "CAD",
                  accountId: "12341235"
                },
                {
                  paymentMethod: "paypal",
                  currency: "EUR",
                  accountId: "12341237"
                }
              ]
            }
        if (data.singleUseProfileToken) {
          jsonResponse.savedCards = [
                {
                    lastDigits: "4312",
                    cardExpiry: { month: "11", year: "2025", expired: false },
                    holderName: "John",
                    cardBin: "423456",
                    paymentToken: "SC0t42HQlmUjgwiP",
                },
                {
                    lastDigits: "123",
                    cardExpiry: { month: "02", year: "2020", expired: false },
                    holderName: "Max",
                    cardBin: "414114",
                    defaultCardIndicator: true,
                    paymentToken: "SCXA2ey53uP5dNe5",
                }
            ];
        }
        if (data.accountId === ACCOUNT_ID_3DS_V2_ENABLED_MASTERCARD) {
            jsonResponse.threeDSecureV2Details = {
                merchantEnabled: true,
                brandsToDeviceFingerprint: ["MASTERCARD"]
            }
        }
        response.end(
            JSON.stringify(jsonResponse)
        );
    },
    mockJsDetailsResponse: function (request, response, data) {
        response.writeHead(200)
        if (data.accountId === ACCOUNT_ID_3DS_V2_ENABLED_MASTERCARD) {
            response.end(JSON.stringify({
                threeDSecureV2Details: {
                    merchantEnabled: true,
                    brandsToDeviceFingerprint: ["MASTERCARD"]
                }
            }));
        } else {
            response.end(JSON.stringify({
                threeDSecureV2Details: {
                    merchantEnabled: true,
                    brandsToDeviceFingerprint: ["VISA"]
                }
            }));
        }
    },
    mockRequestPaymentMethodsResponse: function (request, response, data) {
        response.writeHead(200)
        response.end(JSON.stringify({
          error: null,
          paymentMethods: {
            applePay: {
              merchantId: "123",
              supportedCurrencies: ["USD", "CAD"]
            }
          }
        }));
    },
    mockRequestDeviceFingerprinting: function (request, response, data) {
        response.writeHead(200);
        response.end(JSON.stringify({threatMetrixEnabled:false}));
    },

    mockUpdateSavedCardResponse: function (request, response, data) {
        if (data.card.cardExpiry.year == '2025') {
            response.writeHead(400)
            response.end(JSON.stringify({}))
        } else {
            response.writeHead(200);
            response.end(JSON.stringify({}));
        }
    },

    mockDeleteSavedCardResponse: function (request, response, data) {
        if (data.card.paymentToken == 'SCXA2ey53uP5dNe5') {
            response.writeHead(400);
            response.end();
        } else {
            response.writeHead(204);
            response.end(JSON.stringify({}));
        }
    },
};

function getClientHostname(referer) {
    var protocolLength = referer.substring(0, 4) === "http" ? 8 : 0;
    return referer.substring(0, referer.indexOf("/", protocolLength))
}

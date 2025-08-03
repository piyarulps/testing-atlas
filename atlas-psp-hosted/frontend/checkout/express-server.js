const compression = require('compression');
const express = require("express");
const proxy = require('express-http-proxy');
const url = require('url');

const app = express();
const port = process.argv[2] === "e2e" ? 4000 : 3000;

var allowCrossDomain = function(req, res, next) {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET,PUT,POST,DELETE");
  res.header("Access-Control-Allow-Headers", "Content-Type,CorrelationId,Authorization,X-Paysafe-Credentials,X-App-Version,InvocationId");
  next();
}


app.use(compression());
app.use(allowCrossDomain);
app.use(express.static(__dirname));

app.listen(port, function () {
  console.log("Example app listening on port: " + port + "!");
});

const threeDSecureProxy = proxy(getHost, {
  proxyReqPathResolver: req => url.parse(req.originalUrl).path
});

function getHost(req) {
  var API_KEYS = {
    "Basic ZmRiODIyZGEtODcwMS00M2M3LTgwMTMtMmRkYzBhYWU3YWU4OkItcWEyLTAtNWM5Y2U1YzctMC0zMDJkMDIxNDYzM2ZjNGRjZjEwMDEyZDFkYzY3MWYzNTI0OWRjYzQ3ZmQwYWMwNjUwMjE1MDA4ODA3YWUxMzI2NjhiMDMzN2VhNWVlMzFmMDM1N2M2NWZkNDE5OWY4": "https://api.dev.paysafe.com/threedsecure",
    "Basic aWRfMTAwMzU3NjY1MF9jdXN0b21lclByb2ZpbGU6Qi1xYTItMC01ODE4YzdkYy0wLTMwMmMwMjE0MmE1NWI5MzlhNzQ4MWQ3NDZlZjI1Y2ZmOWRlZDRjY2FhMTJkYzljZTAyMTQxM2M5ZjEwN2FkNDM0NWU3Y2E4NjUyOGQ3M2RkNGUwOWVlM2M4YjRh": "https://api.qa.paysafe.com/threedsecure",
    "Basic T1QtNjc0NDA6Qi1xYTItMC01ODRlZGJlNy0wLTMwMmMwMjE0NzYwMzlkZjViZmVhNTEwOTgxMzI0MjYxM2U2MzVlMDI4YjQwMGYxYTAyMTQ0NDcyZTJmMWNlZGM1NWVmNTlhODM3YjQ3YjU1NjhjMTljODllNTZh": "https://api.test.paysafe.com/threedsecure",
    "Basic T1QtMjA2OkItcDEtMC01ODUyOWM5NS0wLTMwMmMwMjE0MTdhMWY3NmJkOGU0NTQ5MWI0M2VkMWYzYTVmYzJmNGJhNzM5NmEzNTAyMTQxYzJlMjkyMzk4NTM3ZTljNDhmYmUwMThkNGYyZjM4ZDU2ZTQ2OWJl": "https://api.paysafe.com/threedsecure"
  };
  return API_KEYS[req.headers.authorization] ? API_KEYS[req.headers.authorization] : "https://api.qa.paysafe.com/threedsecure";
}
app.use('/threedsecure/*', threeDSecureProxy);

app.get("/", function (req, res) {
  res.redirect("/internal/dist/index.html")
});

app.get("/checkout/v1/latest/index.html", function (req, res) {
  res.redirect("/internal/dist/index.html");
});

app.get("/checkout/*/index.html", function (req, res) {
  res.redirect("/internal/dist/index.html");
});

app.get("/checkout/*/progress.html", function (req, res) {
  res.redirect("/internal/dist/progress.html");
});

app.get("/v1/latest/paysafe.checkout.min.js", function (req, res) {
  res.redirect("/dist/paysafe.checkout.min.js");
});

app.get("/checkout/common/credit-cards.js", function (req, res) {
  let path = require('path');
  res.sendFile(path.resolve('../common/credit-cards.js'));
});

app.get("/internal/resource/spinner.gif", function (req, res) {
  let path = require('path');
  res.sendFile(path.resolve('../resource/spinner.gif'));
});

app.get("/checkout/resource/spinner.gif", function (req, res) {
  let path = require('path');
  res.sendFile(path.resolve('../resource/spinner.gif'));
});

app.post("/checkout/api/v1/tokenize", function (req, res) {
  req.on("data", function (data) {
    let body = JSON.parse(data);
    switch (body.card.cvv) {
      case "211":
        res.status(400).json({
          error: {
            code: "5068",
            message: "Either you submitted a request that is missing a mandatory field or the value of a field does not match the format expected.",
            fieldErrors: [{
              error: "error string",
              field: "card.cardNum"
            }]
          }
        });
        break;
      case "2111":
        res.status(400).json({
          error: {
            code: "9125",
            message: "Unsupported card brand used: AMEX.",
            details: [
              "There was an error (9125), please contact our support."
            ]
          }
        });
        break;
      case "311":
        res.json({
          paymentToken: "123"
        });
        break;
      case "411":
      case "611":
      case "711":
        res.json({
          "threeDSecure": {
            "id": "8222d8f3-eb05-42f4-97ad-aba1d4d8b436",
            "paReq": "eJxVksFuwjAMhl8FcR9J2kAbZCKVcRiTmNiYtMGlKsGDarRA2jJ4+zmlwNZD5C+u/9h/Au8biziaoaksaphgUSRrbKWrQdt+n3mHd0RsluviaLOSi1hI1fNkV3EV+71eKGTsc9XWMI3e8KDhiLZId7kWVOcBuyLJWrNJ8lJDYg7D8YuWylOcA2sQMrTjkSbBUEkqvCDkSYZ6hUeDeWnxQchQcF/5YRB4wguA1Xkwu4rSZx16PWBXgMpu9aYs90WfMTwl2X6LHbPLGDCXAXZvaVq5qCClU7rSc+85N/7ivPx8/ZnMovUW59XH4iscRtEAmPsDVkmJ2uMi4F1ftES33xV9qYDV+5BkrgVNxtEgDcDenRFdwO3/ZSDrLeaGJpBkyY0AT/tdTqNrKrjFwO79Pj45Q01JXknOfUlL8wXO2jrhVFIyRCghahkHwFwpa26NNbdO0b/X8AuWe64x",
            "acsURL": "https://pay.test.netbanx.com/emulator/test_acs"
          }
        });
        break;
      default:
        res.status(404).end();
    }
  });
});

app.post("/checkout/api/v1/card/tokenize", function (req, res) {
  req.on("data", function (data) {
    let body = JSON.parse(data);
    switch (body.card.cvv) {
      case "211":
        res.status(400).json({
          error: {
            code: "5068",
            message: "Either you submitted a request that is missing a mandatory field or the value of a field does not match the format expected.",
            fieldErrors: [
              {
                error: "error string",
                field: "card.cvv"
              }
            ]
          }
        });
        break;
      case "2111":
        res.status(400).json({
          error: {
            code: "9125",
            message: "Unsupported card brand used: AMEX.",
            details: [
              "There was an error (9125), please contact our support."
            ]
          }
        });
        break;
      case "311":
        res.json({
          paymentToken: "123"
        });
        break;
      case "333":
        res.status(400).json({
          error: {
            code: "9107",
            message: "Single use profile token has expired."
          }
        });
        break;
      case "411":
      case "611":
      case "711":
        res.json({
          "threeDSecure": {
            "id": "8222d8f3-eb05-42f4-97ad-aba1d4d8b436",
            "paReq": "eJxVksFuwjAMhl8FcR9J2kAbZCKVcRiTmNiYtMGlKsGDarRA2jJ4+zmlwNZD5C+u/9h/Au8biziaoaksaphgUSRrbKWrQdt+n3mHd0RsluviaLOSi1hI1fNkV3EV+71eKGTsc9XWMI3e8KDhiLZId7kWVOcBuyLJWrNJ8lJDYg7D8YuWylOcA2sQMrTjkSbBUEkqvCDkSYZ6hUeDeWnxQchQcF/5YRB4wguA1Xkwu4rSZx16PWBXgMpu9aYs90WfMTwl2X6LHbPLGDCXAXZvaVq5qCClU7rSc+85N/7ivPx8/ZnMovUW59XH4iscRtEAmPsDVkmJ2uMi4F1ftES33xV9qYDV+5BkrgVNxtEgDcDenRFdwO3/ZSDrLeaGJpBkyY0AT/tdTqNrKrjFwO79Pj45Q01JXknOfUlL8wXO2jrhVFIyRCghahkHwFwpa26NNbdO0b/X8AuWe64x",
            "acsURL": "https://pay.test.netbanx.com/emulator/test_acs"
          }
        });
        break;
      case "511":
        res.status(400).json({
          error: {
            code: "5068",
            message: "Some Error",
            fieldErrors: [{
              error: "error string",
              field: "unknown field"
            }]
          }
        });
        break;
      default:
        res.status(404).end();
    }
  });
});

app.post("/checkout/api/v1/directdebit/eft/tokenize", function (req, res) {
  req.on("data", function (data) {
    let body = JSON.parse(data);
    switch (body.institutionId) {
      case "111":
        res.json({
          paymentToken: "123"
        });
        break;
      case "112":
        res.status(201).json({
          paymentToken: "123"
        });
        break;
      case "211":
        res.status(400).json({
          error: {
            code: "5068",
            message: "Either you submitted a request that is missing a mandatory field or the value of a field does not match the format expected.",
            fieldErrors: [
              {
                "field": "accountNumber",
                "error": "must be 3 digits"
              }
            ]
          }
        });
        break;
      case "311":
        res.status(400).json({
          error: {
            code: "5068",
            message: "Either you submitted a request that is missing a mandatory field or the value of a field does not match the format expected.",
            fieldErrors: [
              {
                "field": "city",
                "error": "field too short"
              }
            ]
          }
        });
        break;
      case "411":
        res.status(400).json({
          error: {
            code: "5068",
            message: "Either you submitted a request that is missing a mandatory field or the value of a field does not match the format expected.",
            fieldErrors: [
              {
                "field": "accountNumber",
                "error": "must be 3 digits"
              },
              {
                "field": "zip",
                "error": "may not be empty"
              },
              {
                "field": "city",
                "error": "field too short"
              }
            ]
          }
        });
        break;
      default:
        res.status(404).end();
    }
  });

});

app.post("/checkout/api/v1/details", function(req, res) {
  req.on("data", function(data) {
    let body = JSON.parse(data);
    let responseData = {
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
          paymentMethod: "paysafecard",
          currency: "EUR",
          accountId: "12341237"
        },
        {
          paymentMethod: "paypal",
          currency: "EUR",
          accountId: "12341237"
        }
      ]
    };
    if (body.singleUseProfileToken) {
      responseData.savedCards = [
        {
          lastDigits: "4312",
          cardExpiry: { month: "11", year: "2099", expired: false },
          cardBin: "111114",
          paymentToken: "SC0t42HQlmUjgwiP",
        },
        {
          lastDigits: "123",
          cardExpiry: { month: "2", year: "2090", expired: false },
          holderName: "Max",
          cardBin: "370123",
          defaultCardIndicator: true,
          paymentToken: "SCXA2ey53uP5dNe5",
        },
        {
          lastDigits: "0162",
          cardExpiry: { month: "05", year: "2095", expired: false },
          cardBin: "675995",
          paymentToken: "SC0t42HQlmUjgwiX",
        },
        {
          lastDigits: "4415",
          cardExpiry: { month: "03", year: "2091", expired: false },
          holderName: "X",
          cardBin: "519133",
          paymentToken: "SCXA2ey53uP5dNeY",
        },
        {
          lastDigits: "0123",
          cardExpiry: { month: "01", year: "2019", expired: true },
          holderName: "Emma",
          cardBin: "601123",
          paymentToken: "SCXA2ey53uP5dNeZ",
        },
        {
          lastDigits: "1000",
          cardExpiry: { month: "11", year: "2022", expired: false },
          holderName: "Emma",
          cardBin: "400000",
          paymentToken: "SCXA2ey53uP5dNeZ",
        }
      ];
    }

    var merchantEnabled = false;
    var brandsToDeviceFingerprint = [];
    if ([1001548810, 1010054910, 1001165040].includes(body.accountId)) {
      merchantEnabled = true;
      brandsToDeviceFingerprint = ["VISA", "MASTERCARD", "MAESTRO"];
    }

    responseData.threeDSecureV2Details = {
      merchantEnabled: merchantEnabled,
      brandsToDeviceFingerprint: brandsToDeviceFingerprint
    };

    switch (body.currency) {
      case "CAD":
      case "USD":
        setTimeout(function() {
          res.json(responseData);
        }, 250);
        break;
      case "EUR":
        setTimeout(function() {
          res.json({
              paymentMethods: [],
              savedCards: []
            });
        }, 250);
        break;
      default:
        res.status(404).end();
    }
  });
});

app.post("/checkout/api/v1/card/delete", function(req, res) {
  req.on("data", function(data) {

    setTimeout(function() {
      let body = JSON.parse(data);

      switch (body.singleUseProfileToken) {
        case "9999999999999999":
          res.status(400).json({
            error: {
              code: "5068",
              message: "Wrong.",
              fieldErrors: [{
                "field": "paymentToken",
                "error": "must be 9 digits"
              }]
            }});
          break;
        case "7777777777777777":
          res.status(400).json({
            error: {
              code: "9107",
              message: "Single use profile token has expired."
            }
          });
          break;
        default:
          res.status(204).json({});
      }
    }, 350);
  });
});

app.get("/checkout/api/v1/paymentmethods/:currency", function (req, res) {
  // Simulate 1sec response delay time
  setTimeout(function () {
    res.json({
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
          accountId: "12341235",
        },
        {
          paymentMethod: "paysafecard",
          currency: "EUR",
          accountId: "12341237",
        },
        {
          paymentMethod: "paypal",
          currency: "EUR",
          accountId: "12341237",
        }
      ]
    })
  }, 250);
});

app.get("/checkout/api/v1/devicefingerprinting", function (req, res) {
  setTimeout(function (){
    res.json({"threatMetrixOrgId":"zbc6diwi","threatMetrixEnabled":true});
  }, 500);
});

app.post("/checkout/api/v1/directdebit/ach/tokenize", function (req, res) {
  req.on("data", function (data) {
    let body = JSON.parse(data);
    switch(body.routingNumber) {
      case "111111111":
        res.json({
          paymentToken: "123"
        });
        break;
      case "222222222":
        res.status(400).json({
          error: {
            code: "5068",
            message: "Either you submitted a request that is missing a mandatory field or the value of a field does not match the format expected.",
            fieldErrors: [
              {
                "field": "accountNumber",
                "error": "must be 3 digits"
              }
            ]
          }
        });
        break;
      case "333333333":
        res.status(400).json({
          error: {
            code: "5068",
            message: "Either you submitted a request that is missing a mandatory field or the value of a field does not match the format expected.",
            fieldErrors: [
              {
                "field": "accountNumber",
                "error": "must be 3 digits"
              },
              {
                "field": "zip",
                "error": "may not be empty"
              },
              {
                "field": "city",
                "error": "field too short"
              }
            ]
          }
        });
        break;
      case "444444444":
        res.status(400).json({
          error: {
            code: "5068",
            message: "Either you submitted a request that is missing a mandatory field or the value of a field does not match the format expected.",
            fieldErrors: [
              {
                "field": "routingNumber",
                "error": "must be 9 digits"
              },
            ]
          }
        });
        break;
      default:
        res.status(404).end();
    }
  });
});

app.post("/checkout/api/v1/log", function (req, res) {
  res.json({});
});

app.post("/checkout/api/v1/apm/paysafecard/tokenize", function (req, res) {
  var apmRedirectUrl = createApmRedirectUrl(req);

  res.status(201).json({
    "paymentToken": "fakeToken46765",
    "links": [
      {
        "rel": "self",
        "href": "http://paysafe.com"
      },
      {
        "rel": "redirect_payment",
        "href": apmRedirectUrl
      }
    ]
  });
});

app.post("/checkout/api/v1/apm/interac/tokenize", function (req, res) {
  var apmRedirectUrl = createApmRedirectUrl(req);

  res.status(201).json({
    "paymentToken": "interacToken",
    "links": [
      {
        "rel": "self",
        "href": "http://www.interac.ca"
      },
      {
        "rel": "redirect_payment",
        "href": apmRedirectUrl
      }
    ]
  });
});

app.post("/checkout/api/v1/apm/paypal/tokenize", function (req, res) {
  res.status(201).json({
    "gatewayResponse": {
      "id":"PAY-1GP19393L1309835FLM5TS5A",
    },
    "paymentToken": "paypalToken",
    "links": [
      {
        "rel": "self",
        "href": "http://www.paypal.com"
      }
    ]
  });
});

app.get("/checkout/api/v1/apm/lookup", function (req, res) {
  if (req.query.lookupUrl === "http://www.interac.ca") {
    res.json({
      "id": "a13fb88e-c210-452e-9190-dba69936a7a8",
      "amount": "150",
      "currencyCode": "CAD",
      "paymentToken": "interacToken",
      "returnLinks": [{ "rel": "default", "href": "http://www.interac.ca" }],
      "txnTime": "2017-10-04T12:12:10Z",
      "status": "WAITING_FINALIZATION",
      "links": [{"rel": "self", "href": "http://www.interac.ca" }]
    });
  } else if (req.query.lookupUrl === "http://www.paypal.com") {
    res.json({
      "id": "a13fb88e-c210-452e-9190-dba69936a7a7",
      "amount": "150",
      "currencyCode": "EUR",
      "paymentType": "PAYPAL",
      "paymentToken": "fakeToken46765",
      "returnLinks": [{ "rel": "default", "href": "http://paysafe.com" }],
      "paysafecard": { "customerId": "customerId" },
      "txnTime": "2017-10-04T12:12:10Z",
      "status": "WAITING_FINALIZATION",
      "links": [{ "rel": "self", "href": "http://paysafe.com" }]
    });
  }  else {
    res.json({
      "id": "a13fb88e-c210-452e-9190-dba69936a7a7",
      "amount": "150",
      "currencyCode": "EUR",
      "paymentType": "PAYSAFECARD",
      "paymentToken": "fakeToken46765",
      "returnLinks": [{ "rel": "default", "href": "http://paysafe.com" }],
      "paysafecard": { "customerId": "customerId" },
      "txnTime": "2017-10-04T12:12:10Z",
      "status": "WAITING_FINALIZATION",
      "links": [{ "rel": "self", "href": "http://paysafe.com" }]
    });
  }
});

app.post("/checkout/api/v1/card/update", function(req, res) {
  req.on("data", function (data) {
    let body = JSON.parse(data);
    switch(body.card.cardExpiry.year) {
      case "2091":
        res.status(400).json({
          error: {
            code: "5068",
            message: "Either you submitted a request that is missing a mandatory field or the value of a field does not match the format expected.",
            fieldErrors: [{
              error: "Card expired",
              field: "card.cardExpiry.year"
            }]
          }
        });
        break;
      case "2092":
        res.status(400).json({
          error: {
            code: "9107",
            message: "Single use profile token has expired."
          }
        });
        break;
      case "2093":
        res.status(404).end();
        break;
      default:
        res.json({});
    }
  })
});

function createApmRedirectUrl(req) {
  var host = req.get('host');
  return "http://" + host + "/internal/dist/apm.html";
}

app.post("/checkout/api/v1(/card)?/three-d-secure/tokenize", function (req, res) {
  req.on("data", function (data) {
    let body = JSON.parse(data);
    switch (body.card.cvv) {
      case "211":
        res.status(400).json({
          error: {
            code: "5068",
            message: "Either you submitted a request that is missing a mandatory field or the value of a field does not match the format expected.",
            fieldErrors: [{
              error: "error string",
              field: "card.cardNum"
            }]
          }
        });
        case "222":
          res.status(400).json({
            error: {
              code: "5068",
              message: "Either you submitted a request that is missing a mandatory field or the value of a field does not match the format expected.",
              fieldErrors: [{
                error: "error string",
                field: "card.cvv",
              },
              {
                error: "error string",
                field: "card.holderName"
              }]
            }
          });
        break;
      case "333":
        res.status(400).json({
          error: {
            code: "9107",
            message: "Single use profile token has expired."
          }
        });
        break;
      case "311":
        res.json({
          paymentToken: "SCKhgbHRqoH6RE2S"
        });
        break;
      case "411":
      case "511":
      case "611":
      case "711":
        res.json({
          threeDSecure: {
            sdkChallengePayload: "eyJhY3NVcmwiOiJodHRwczovLzBtZXJjaGFudGFjc3N0YWcuY2FyZGluYWxjb21tZXJjZS5jb20vTWVyY2hhbnRBQ1NXZWIvY3JlcS5qc3AiLCJwYXlsb2FkIjoiZXlKdFpYTnpZV2RsVkhsd1pTSTZJa05TWlhFaUxDSnRaWE56WVdkbFZtVnljMmx2YmlJNklqSXVNaTR3SWl3aWRHaHlaV1ZFVTFObGNuWmxjbFJ5WVc1elNVUWlPaUl4TkRWaU1HTXdNeTAxTW1Vd0xUUm1PRFF0WWpjMk1TMHdPRFk1TmpKalpEYzFOR1VpTENKaFkzTlVjbUZ1YzBsRUlqb2lZV0kwTVdZellUQXRPRGcyT1MwMFpHWmhMV0ptTURRdE9HRm1NRFk0TkdSa05tRTRJaXdpWTJoaGJHeGxibWRsVjJsdVpHOTNVMmw2WlNJNklqQXlJbjAiLCJ0cmFuc2FjdGlvbklkIjoiS1ZJY1VTd3RVRUxlWGtGQ1VyUjAiLCJhY2NvdW50SWQiOiIxMDEwMDU0OTEwIiwiaWQiOiJmNTdlZTZiMi1jNTI1LTRmN2UtOTg2Ni00MmJmYjM1ZDhmN2IiLCJjYXJkVHlwZSI6IlZJIn0="
          }
        });
        break;
      case "811":
        res.status(400).json({
          error: {
            code: "5068",
            message: "Either you submitted a request that is missing a mandatory field or the value of a field does not match the format expected.",
            fieldErrors: [{
              error: "should be a valid ISO 8601 date format YYYY-MM-DD",
              field: "threeDSecure.userAccountDetails.changedDate"
            }, {
              error: "should be between 0 and 99",
              field: "threeDSecure.userAccountDetails.addCardAttemptsForLastDay"
            }]
          }
        });
        break;
      default:
        res.status(404).end();
    }
  });
});

app.post("/checkout/api/v1(/card)?/three-d-secure/authentications", function (req, res) {
  req.on("data", function (data) {
    let body = JSON.parse(data);
    switch (body.card.cvv) {
      case "411":
        res.json({
          paymentToken: "SCKhgbHRqoH6RE2S"
        });
        break;
      case "511":
        res.status(400).json({
          error: {
            code: "5000",
            message: "Your merchant account authentication failed."
          }
        });
      case "611":
        res.status(400).json({
          error: {
            code: "1007",
            message: "Error communicating with downstream provider"
          }
        });
      case "711":
        res.status(400).json({
          error: {
            code: "5068",
            message: "Either you submitted a request that is missing a mandatory field or the value of a field does not match the format expected.",
            fieldErrors: [{
              error: "error string",
              field: "card.cardNum"
            }]
          }
        });
      default:
        res.status(404).end();
    }
  });
});

app.post("/checkout/api/v1/three-d-secure/results/:version", function (req, res) {
  let path = require('path');
  res.sendFile(path.resolve('../acs-server-mock.html'));
});

app.post("/checkout/api/v1(/card)?/three-d-secure/authentications/:enrollmentId", function (req, res) {
  req.on("data", function (data) {
    let body = JSON.parse(data);
    switch (body.card.cvv) {
      case "411":
        res.json({
          paymentToken: "SCKhgbHRqoH6RE2S"
        });
        break;
      case "611":
        res.status(400).json({
          error: {
            code: "9040",
            message: "Authentication not accepted. Try again with the same or another card."
          }
        });
        break;
      case "711":
        res.status(400).json({
          error: {
            code: "5068",
            message: "Some Error",
            fieldErrors: [{
              error: "error string",
              field: "unknown field"
            }]
          }
        });
        break;
      default:
        res.status(404).end();
    }
  });
});

const express = require("express");
const proxy = require("express-http-proxy");
const url = require("url");
const https = require("https");

const app = express();
const port = 3000;

app.use(express.static(__dirname));

app.listen(port, function () {
  console.log("Example app listening on port: " + port + "!");
});

const threeDSecureProxy = proxy(getHost, {
  proxyReqPathResolver: req => url.parse(req.originalUrl).path
});

function getHost(req) {
  var API_KEYS = {
    "Basic TWV0aXNJbnRlcmFjU1VUOkItcWEyLTAtNWE0NjBmMDgtMC0zMDJjMDIxNDRjYzkxZjhjY2ZlMzYxM2UxODYxNWM3ODcyMTYxMGNkNzI1YjA1NGEwMjE0NTc3N2ZiYjY4ZjU2NzkxY2M4MDJhMDc2ZDg5ZWRlNTZkMTU3YTE4YQ==": "https://api.dev.paysafe.com/threedsecure",
    "Basic aWRfMTAwMzU3NjY1MF9jdXN0b21lclByb2ZpbGU6Qi1xYTItMC01ODE4YzdkYy0wLTMwMmMwMjE0MmE1NWI5MzlhNzQ4MWQ3NDZlZjI1Y2ZmOWRlZDRjY2FhMTJkYzljZTAyMTQxM2M5ZjEwN2FkNDM0NWU3Y2E4NjUyOGQ3M2RkNGUwOWVlM2M4YjRh": "https://api.qa.paysafe.com/threedsecure",
    "Basic T1QtNjc0NDA6Qi1xYTItMC01ODRlZGJlNy0wLTMwMmMwMjE0NzYwMzlkZjViZmVhNTEwOTgxMzI0MjYxM2U2MzVlMDI4YjQwMGYxYTAyMTQ0NDcyZTJmMWNlZGM1NWVmNTlhODM3YjQ3YjU1NjhjMTljODllNTZh": "https://api.test.paysafe.com/threedsecure",
    "Basic T1QtMjA2OkItcDEtMC01ODUyOWM5NS0wLTMwMmMwMjE0MTdhMWY3NmJkOGU0NTQ5MWI0M2VkMWYzYTVmYzJmNGJhNzM5NmEzNTAyMTQxYzJlMjkyMzk4NTM3ZTljNDhmYmUwMThkNGYyZjM4ZDU2ZTQ2OWJl": "https://api.paysafe.com/threedsecure"
  };
  return API_KEYS[req.headers.authorization] ? API_KEYS[req.headers.authorization] : "https://api.qa.paysafe.com/threedsecure";
}
app.use('/threedsecure/*', threeDSecureProxy);

app.get("/v1/latest/paysafe.min.js", function (req, res) {
  res.redirect("/dist/paysafe.min.js");
});

app.get("/js/*/internal/index.html", function (req, res) {
  res.redirect("/dist/index.html");
});

app.get("/js/common/credit-cards.js", function (req, res) {
  let path = require('path');
  res.sendFile(path.resolve('../common/credit-cards.js'));
});

app.post("/js/api/v1/tokenize", function (req, res) {
  req.on("data", function (data) {
    let body = JSON.parse(data);
    switch (body.card.cvv) {
      case "211":
        res.writeHead(400)
        res.end(JSON.stringify({
          error: {
            code: "5068",
            message: "Either you submitted a request that is missing a mandatory field or the value of a field does not match the format expected.",
            fieldErrors: [{
              error: "error string",
              field: "card.cardNum"
            }]
          }
        }));
        break;
      case "2111":
        res.writeHead(400)
        res.end(JSON.stringify({
          error: {
            code: "9125",
            message: "Unsupported card brand used: AMEX.",
            details: [
              "There was an error (9125), please contact our support."
            ]
          }
        }));
        break;
      case "311":
        res.end(JSON.stringify({
          paymentToken: "123"
        }));
        break;
      case "411":
        res.end(JSON.stringify({
          "threeDSecure": {
            "id": "8222d8f3-eb05-42f4-97ad-aba1d4d8b436",
            "paReq": "eJxVksFuwjAMhl8FcR9J2kAbZCKVcRiTmNiYtMGlKsGDarRA2jJ4+zmlwNZD5C+u/9h/Au8biziaoaksaphgUSRrbKWrQdt+n3mHd0RsluviaLOSi1hI1fNkV3EV+71eKGTsc9XWMI3e8KDhiLZId7kWVOcBuyLJWrNJ8lJDYg7D8YuWylOcA2sQMrTjkSbBUEkqvCDkSYZ6hUeDeWnxQchQcF/5YRB4wguA1Xkwu4rSZx16PWBXgMpu9aYs90WfMTwl2X6LHbPLGDCXAXZvaVq5qCClU7rSc+85N/7ivPx8/ZnMovUW59XH4iscRtEAmPsDVkmJ2uMi4F1ftES33xV9qYDV+5BkrgVNxtEgDcDenRFdwO3/ZSDrLeaGJpBkyY0AT/tdTqNrKrjFwO79Pj45Q01JXknOfUlL8wXO2jrhVFIyRCghahkHwFwpa26NNbdO0b/X8AuWe64x",
            "acsURL": "https://pay.test.netbanx.com/emulator/test_acs"
          }
        }));
        break;
      default:
        res.status(404).end();
    }
  });
});

app.post("/js/api/v1/log", function (req, res) {
  res.writeHead(200);
  res.end();
});

app.get("/js/api/v1/devicefingerprinting", function (req, res) {
  res.writeHead(200);
  res.end(JSON.stringify({
    "threatMetrixOrgId": "123456",
     "threatMetrixEnabled": true
  }));
});

app.post("/js/api/v1/details", function (req, res) {
  res.writeHead(200);
  res.end(JSON.stringify({
    threeDSecureV2Details: {
      merchantEnabled: true,
      brandsToDeviceFingerprint: ["VISA"]
    }
  }));
});

app.post("/js/api/v1/three-d-secure/tokenize", function (req, res) {
  req.on("data", function (data) {
    let body = JSON.parse(data);
    switch (body.card.cvv) {
      case "211":
        res.writeHead(400)
        res.end(JSON.stringify({
          error: {
            code: "5068",
            message: "Either you submitted a request that is missing a mandatory field or the value of a field does not match the format expected.",
            fieldErrors: [{
              error: "error string",
              field: "card.cardNum"
            }, {
              error: "should be a valid ISO 8601 date format YYYY-MM-DD",
              field: "threeDSecure.userAccountDetails.changedDate"
            }]
          }
        }));
        break;
      case "311":
        res.end(JSON.stringify({
          paymentToken: "SCKhgbHRqoH6RE2S"
        }));
        break;
      case "411":
      case "511":
      case "611":
        res.end(JSON.stringify({
          threeDSecure: {
            sdkChallengePayload: "eyJhY3NVcmwiOiJodHRwczovLzBtZXJjaGFudGFjc3N0YWcuY2FyZGluYWxjb21tZXJjZS5jb20vTWVyY2hhbnRBQ1NXZWIvY3JlcS5qc3AiLCJwYXlsb2FkIjoiZXlKdFpYTnpZV2RsVkhsd1pTSTZJa05TWlhFaUxDSnRaWE56WVdkbFZtVnljMmx2YmlJNklqSXVNaTR3SWl3aWRHaHlaV1ZFVTFObGNuWmxjbFJ5WVc1elNVUWlPaUppWkRWaU16aGtaUzAxWlROakxUUmlOek10T1dJMllTMWxObUUzTm1GaE1tSm1OallpTENKaFkzTlVjbUZ1YzBsRUlqb2laRGxoTkRaa1lqVXRaR1EyTlMwMFlqSXpMV0U0WTJRdE1qY3pZVFkzTWpSaFkyVmlJaXdpWTJoaGJHeGxibWRsVjJsdVpHOTNVMmw2WlNJNklqQXlJbjAiLCJ0cmFuc2FjdGlvbklkIjoib0U5N3d1dTZnemJRVFozbGVkeTAiLCJhY2NvdW50SWQiOiIxMDEwMDU0OTEwIiwiaWQiOiJjMWUyMTE5Yy1mMWVkLTRlMjktOTM2Ni0yNDdhNzllZTAxMjUiLCJjYXJkVHlwZSI6IlZJIn0="
          }
        }));
        break;
      case "711":
        createSdkChallengePayload(body, res);
        break;
      case "811":
      res.writeHead(400)
      res.end(JSON.stringify({
        error: {
          code: "5068",
          message: "Either you submitted a request that is missing a mandatory field or the value of a field does not match the format expected.",
          fieldErrors: [{
            error: "error string",
            field: "threeDSecure.authenticationPurpose"
          }]
        }
      }));
      break;
    default:
        res.status(404).end();
    }
  });
});

app.post("/js/api/v1/three-d-secure/authentications", function (req, res) {
  req.on("data", function (data) {
    let body = JSON.parse(data);
    switch (body.card.cardExpiry.year) {
      case "2031":
        res.end(JSON.stringify({
          paymentToken: "SCKhgbHRqoH6RE2S"
        }));
        break;
      case "2032":
        res.writeHead(400)
        res.end(JSON.stringify({
          error: {
            code: "5000",
            message: "Your merchant account authentication failed."
          }
        }));
        break;
      case "2033":
        res.writeHead(400)
        res.end(JSON.stringify({
          error: {
            code: "1007",
            message: "Error communicating with downstream provider"
          }
        }));
        break;
      case "2034":
        res.writeHead(400)
        res.end(JSON.stringify({
          error: {
            code: "5068",
            message: "Either you submitted a request that is missing a mandatory field or the value of a field does not match the format expected.",
            fieldErrors: [{
              error: "error string",
              field: "card.cardNum"
            }]
          }
        }));
        break;
      default:
        res.status(404).end();
    }
  });
});

function createSdkChallengePayload(reqBody, initialRes) {
  const data = JSON.stringify({
    "transactionIntent": "GOODS_OR_SERVICE_PURCHASE",
    "currency": reqBody.threeDSecure.currency,
    "merchantUrl": "https://netbanx.com",
    "deviceChannel": "BROWSER",
    "merchantRefNum": reqBody.clientInfo.invocationId,
    "authenticationPurpose": "PAYMENT_TRANSACTION",
    "card": {
      "cardExpiry": {
        "month": "01",
        "year": 2022
      },
      "holderName": "John Ivanov",
      "cardNum": reqBody.card.cardNum
    },
    "amount": "2905",
    "deviceFingerprintingId": reqBody.threeDSecure.deviceFingerprintingId,
    "messageCategory": "PAYMENT"
  });

  const options = {
    hostname: "api.qa.paysafe.com",
    port: 443,
    path: "/threedsecure/v2/accounts/" + reqBody.threeDSecure.accountId + "/authentications",
    method: "POST",
    headers: {
      "Authorization": "Basic aWRfMTAwMzU3NjY1MF9jdXN0b21lclByb2ZpbGU6Qi1xYTItMC01ODE4YzdkYy0wLTMwMmMwMjE0MmE1NWI5MzlhNzQ4MWQ3NDZlZjI1Y2ZmOWRlZDRjY2FhMTJkYzljZTAyMTQxM2M5ZjEwN2FkNDM0NWU3Y2E4NjUyOGQ3M2RkNGUwOWVlM2M4YjRh",
      "Content-Type": "application/json",
      "Content-Length": data.length
    }
  };

  const req = https.request(options, (res) => {
    let whole = "";
    res.on("data", (chunk) => {
      whole += chunk;
    });

    res.on("end", () => {
      initialRes.end(JSON.stringify({
        threeDSecure: {
          sdkChallengePayload: JSON.parse(whole).sdkChallengePayload
        }
      }));
    });
  })

  req.on("error", (error) => {
    console.error(error);
    initialRes
    .status(404)
    .end(error);
  })

  req.write(data)
  req.end()
}

var express = require("express");
var app = express();
var fs = require("fs");

const CARD_AUTHENTICATION_ERROR_9040 = "4111111111111112";
const CARD_SUCCESSFUL = "4111111111111111";

const CVV_SUCCESSFUL_TOKEN = "111";
const CVV_SUCCESSFUL_3DS = "211";
const CVV_FAILED_AUTHORIZATION = "311";

const INSTITUTION_ID_INVALID_EFT_FIELDS = "211";
const INSTITUTION_ID_INVALID_BILLING_ADDRESS = "311";
const INSTITUTION_ID_INVALID_EFT_AND_BILLING_ADDRESS_FIELDS = "411";
const ROUTING_NUMBER_INVALID_ACH_FIELD = "222222222";

var allowCrossDomain = function(req, res, next) {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Methods", "GET,PUT,POST,DELETE");
    res.header("Access-Control-Allow-Headers", "Content-Type,CorrelationId,Authorization,X-Paysafe-Credentials,X-App-Version,InvocationId");
    next();
}

app.use(express.static(__dirname));
app.use(allowCrossDomain);

app.listen(3000, function () {
  console.log("Backend mock listening on port 3000!");
});

app.post("/checkout/api/v1/tokenize", function (req, res) {
  req.on("data", function (data) {
    var body = JSON.parse(data);
    res.set('Content-Type', 'application/json');
    switch (body.card.cvv) {
      case CVV_SUCCESSFUL_TOKEN:
        res.send(
          JSON.stringify({
            "paymentToken": "SC8W8eCPd0ZdOSGZ",
            "error": null,
            "threeDSecure": null
          })
        );
        break;
      case CVV_SUCCESSFUL_3DS:
        res.send(
          JSON.stringify({
            "paymentToken": null,
            "error": null,
            "threeDSecure":{
              "id": "8222d8f3-eb05-42f4-97ad-aba1d4d8b436",
              "paReq": "eJxVksFuwjAMhl8FcR9J2kAbZCKVcRiTmNiYtMGlKsGDarRA2jJ4+zmlwNZD5C+u/9h/Au8biziaoaksaphgUSRrbKWrQdt+n3mHd0RsluviaLOSi1hI1fNkV3EV+71eKGTsc9XWMI3e8KDhiLZId7kWVOcBuyLJWrNJ8lJDYg7D8YuWylOcA2sQMrTjkSbBUEkqvCDkSYZ6hUeDeWnxQchQcF/5YRB4wguA1Xkwu4rSZx16PWBXgMpu9aYs90WfMTwl2X6LHbPLGDCXAXZvaVq5qCClU7rSc+85N/7ivPx8/ZnMovUW59XH4iscRtEAmPsDVkmJ2uMi4F1ftES33xV9qYDV+5BkrgVNxtEgDcDenRFdwO3/ZSDrLeaGJpBkyY0AT/tdTqNrKrjFwO79Pj45Q01JXknOfUlL8wXO2jrhVFIyRCghahkHwFwpa26NNbdO0b/X8AuWe64x",
              "acsURL": "http://127.0.0.1:3000/emulator/test_acs"
            }
          })
        );
        break;
      case CVV_FAILED_AUTHORIZATION:
        res.writeHead(401);
        res.end();
        break;
      case "400":
        res.status(400).send(
          JSON.stringify({
            "paymentToken": null,
            "error":{
              "code": 5068,
              "fieldErrors": [{
                "error": "Luhn checksum failed",
                "field": "card.cardNul"
              }
            ],
              "message": "Either you submitted a request that is missing a mandatory field or the value of a field does not match the format expected."
            }
          }
        ));
        break;
      default:
        res.writeHead(body.card.cvv);
        res.end();
        break;
    }
  })
});

app.post("/checkout/api/v1/three-d-secure/authentications/8222d8f3-eb05-42f4-97ad-aba1d4d8b436", function (req, res) {
  req.on("data", function (data) {
    var body = JSON.parse(data);
    if (body.card.cardNum === CARD_SUCCESSFUL && body.card.cvv === CVV_SUCCESSFUL_3DS) {
      res.end(
        JSON.stringify({
          "paymentToken": "XC8W5eCPd0YdOSGZ",
          "error": null
        })
      );
    }
    if (body.card.cardNum === CARD_AUTHENTICATION_ERROR_9040 && body.card.cvv === CVV_SUCCESSFUL_3DS) {
      res.end(
        JSON.stringify({
          "liveMode": true,
          "error": {
            "code": "9040",
            "message": "Authentication not accepted. Try again with the same or another card.",
            "details": [
              "Authentication result is not accepted for the provided account."
            ]
          }
        })
      );
    }
  })
});

app.post("/checkout/api/v1/directdebit/eft/tokenize", function (req, res) {
  req.on("data", function (data) {
    var body = JSON.parse(data);
    switch (body.institutionId) {
      case INSTITUTION_ID_INVALID_EFT_FIELDS:
        res.writeHead(400);
        res.end(JSON.stringify({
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
        }));
        break;
      case INSTITUTION_ID_INVALID_BILLING_ADDRESS:
        res.writeHead(400);
        res.end(JSON.stringify({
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
        }));
        break;
      case INSTITUTION_ID_INVALID_EFT_AND_BILLING_ADDRESS_FIELDS:
        res.writeHead(400);
        res.end(JSON.stringify({
          error: {
            code: "5068",
            message: "Either you submitted a request that is missing a mandatory field or the value of a field does not match the format expected.",
            fieldErrors: [
              {
                "field": "bankAccount.accountNumber",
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
        }));
        break;
      default:
        res.writeHead(200);
        res.end(JSON.stringify({
          paymentToken: "123"
        }));
        break;
    }
  });
});

app.post("/checkout/api/v1/directdebit/ach/tokenize", function (req, res) {
  req.on("data", function (data) {
    var body = JSON.parse(data);
    switch(body.routingNumber) {
      case ROUTING_NUMBER_INVALID_ACH_FIELD:
        res.writeHead(400);
        res.end(JSON.stringify({
          error: {
            code: "5068",
            message: "Either you submitted a request that is missing a mandatory field or the value of a field does not match the format expected.",
            fieldErrors: [
              {
                "field": "routingNumber",
                "error": "must be 9 digits"
              }
            ]
          }
        }));
        break;
      default:
        res.writeHead(200);
        res.end(JSON.stringify({
          paymentToken: "123"
        }));
        break;
    }
  });
});

app.get("/checkout/api/v1/paymentmethods/:currency", function (req, res) {
  res.end(JSON.stringify({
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
      },
      {
        paymentMethod: "paysafecard",
        currency: "EUR"
      },
      {
        paymentMethod: "paypal",
        currency: "EUR"
      }
    ]
  }));
});

app.post("/emulator/test_acs", function (req, res) {
  var html = fs.readFileSync("../acs-server-mock.html", "utf8")
  res.send(html)
});

app.post("/checkout/api/v1/apm/paysafecard/tokenize", function (req, res) {
  var apmRedirectUrl = createApmRedirectUrl(req);

  res.writeHead(201);
  res.end(JSON.stringify({
    "paymentToken": "fakeToken46765",
    "links": [
      {
        "rel": "self",
        "href": "http://atlas.com"
      },
      {
        "rel": "redirect_payment",
        "href": apmRedirectUrl
      }
    ]
  }));
});

app.post("/checkout/api/v1/apm/interac/tokenize", function (req, res) {
  var apmRedirectUrl = createApmRedirectUrl(req);

  res.writeHead(201);
  res.end(JSON.stringify({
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
  }));
});

app.get("/checkout/api/v1/devicefingerprinting", function (req, res) {
  setTimeout(function () {
    res.end(JSON.stringify({"threatMetrixOrgId":"zbc6diwi","threatMetrixEnabled":true}));
  });
});

app.post("/checkout/api/v1/apm/paypal/tokenize", function (req, res) {
  res.writeHead(201);
  res.end(JSON.stringify({
    "id":"PAY-30R8749937985261RLML3KII",
    "paymentToken": "paypalToken",
    "links": [
      {
        "rel": "self",
        "href": "http://www.paypal.com"
      }
    ]
  }));
});

function createApmRedirectUrl(req) {
  var host = req.get('host');
  return "http://" + host + "/internal/dist/apm.html";
}

var express = require("express");
var app = express();
var fs = require("fs");

const CARD_AUTHENTICATION_ERROR_9040 = "4111111111111129";
const CARD_SUCCESSFUL = "4111111111111111";

const CVV_SUCCESSFUL_TOKEN = "111";
const CVV_SUCCESSFUL_3DS = "211";
const CVV_3DS_V2_VALIDATION_FAILED = "777";

const CVV_SAVED_CARD_SUCCESSFUL_3DS = "212";
const CVV_3DS_AUTH_FAILED = "911";
const CVV_FAILED_AUTHORIZATION = "311";

const INSTITUTION_ID_INVALID_EFT_FIELDS = "211";
const INSTITUTION_ID_INVALID_BILLING_ADDRESS = "311";
const INSTITUTION_ID_INVALID_EFT_AND_BILLING_ADDRESS_FIELDS = "411";
const ROUTING_NUMBER_INVALID_ACH_FIELD = "222222222";

var allowCrossDomain = function(req, res, next) {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Methods", "GET,PUT,POST,DELETE");
    res.header("Access-Control-Allow-Headers", "Content-Type,CorrelationId,Authorization,X-atlas-Credentials,X-App-Version,InvocationId");
    next();
}

app.use(express.static(__dirname));
app.use(allowCrossDomain);

app.listen(3000, function () {
  console.log("Backend mock listening on port 3000!");
});

app.get("/threedsecure/js/latest/atlas.threedsecure.min.js", function (req, res) {
  res.send("<script>atlas.threedsecure={}</script>");
});

app.post("/checkout/api/v1(/card)?/tokenize", function (req, res) {
  req.on("data", function (data) {
    var body = JSON.parse(data);
    res.set('Content-Type', 'application/json');
    switch (body.card.cvv) {
      case CVV_SUCCESSFUL_TOKEN:
        res.json({
            "paymentToken": "SC8W8eCPd0ZdOSGZ",
            "error": null,
            "threeDSecure": null
          });
        break;
      case CVV_SAVED_CARD_SUCCESSFUL_3DS:
      case CVV_3DS_AUTH_FAILED:
      case CVV_SUCCESSFUL_3DS:
        res.json({
            "paymentToken": null,
            "error": null,
            "threeDSecure":{
              "id": "8222d8f3-eb05-42f4-97ad-aba1d4d8b436",
              "paReq": "eJxVksFuwjAMhl8FcR9J2kAbZCKVcRiTmNiYtMGlKsGDarRA2jJ4+zmlwNZD5C+u/9h/Au8biziaoaksaphgUSRrbKWrQdt+n3mHd0RsluviaLOSi1hI1fNkV3EV+71eKGTsc9XWMI3e8KDhiLZId7kWVOcBuyLJWrNJ8lJDYg7D8YuWylOcA2sQMrTjkSbBUEkqvCDkSYZ6hUeDeWnxQchQcF/5YRB4wguA1Xkwu4rSZx16PWBXgMpu9aYs90WfMTwl2X6LHbPLGDCXAXZvaVq5qCClU7rSc+85N/7ivPx8/ZnMovUW59XH4iscRtEAmPsDVkmJ2uMi4F1ftES33xV9qYDV+5BkrgVNxtEgDcDenRFdwO3/ZSDrLeaGJpBkyY0AT/tdTqNrKrjFwO79Pj45Q01JXknOfUlL8wXO2jrhVFIyRCghahkHwFwpa26NNbdO0b/X8AuWe64x",
              "acsURL": "http://127.0.0.1:3000/emulator/test_acs"
            }
          });
        break;
      case CVV_FAILED_AUTHORIZATION:
        res.status(401).end();
        break;
      case "400":
        res.status(400).json({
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
        );
        break;
      case "333":
      res.status(400).json({
        error: {
          code: "9107",
          message: "Single use profile token has expired."
        }
      });
        break;
      case CVV_3DS_V2_VALIDATION_FAILED:
    	res.status(400).json({
    	  paymentToken: null,
   	      error: {
   	        code: "5068",
   	        message: "Either you submitted a request that is missing a mandatory field or the value of a field does not match the format expected.",
   	        fieldErrors: [{
   	          error: "ThreeDS maxAuthorizationsForInstalmentPayment has to be a number between 0 and 999.",
   	          field: "threeDS.maxAuthorizationsForInstalmentPayment"
   	        }]
   	      }
  	    });
      break;
      default:
        res.json(body.card.cvv);
        break;
    }
  })
});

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
        break;
      case "111":
        res.json({
          paymentToken: "SC8W8eCPd0ZdOSGZ"
        });
        break;
      case "411":
      case "511":
      case "611":
      case "711":
        res.json({
          threeDSecure: {
            sdkChallengePayload: "sdkChallengePayload"
          }
        });
        break;
      default:
        res.status(404).end();
    }
  });
});

app.post("/checkout/api/v1(/card)?/three-d-secure/authentications/8222d8f3-eb05-42f4-97ad-aba1d4d8b436", function (req, res) {
  req.on("data", function (data) {
    var body = JSON.parse(data);
    if (body.card.cardNum === CARD_SUCCESSFUL && body.card.cvv === CVV_SUCCESSFUL_3DS ||
    	body.card.cvv === CVV_SAVED_CARD_SUCCESSFUL_3DS) {
      res.json({
          "paymentToken": "XC8W5eCPd0YdOSGZ",
          "error": null
        });
    }
    if (body.card.cardNum === CARD_AUTHENTICATION_ERROR_9040 && body.card.cvv === CVV_SUCCESSFUL_3DS ||
    	body.card.cvv === CVV_3DS_AUTH_FAILED) {
      res.status(400).json({
          "error": {
            "code": "9040",
            "message": "Authentication not accepted. Try again with the same or another card.",
            "details": [
              "Authentication result is not accepted for the provided account."
            ]
          }
        });
    }
  })
});

app.post("/checkout/api/v1/three-d-secure/authentications", function (req, res) {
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
        break;
      case "611":
        res.status(400).json({
          error: {
            code: "1007",
            message: "Error communicating with downstream provider"
          }
        });
        break;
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
        break;
      default:
        res.status(404).end();
    }
  });
});

app.post("/checkout/api/v1/directdebit/eft/tokenize", function (req, res) {
  req.on("data", function (data) {
    var body = JSON.parse(data);
    switch (body.institutionId) {
      case INSTITUTION_ID_INVALID_EFT_FIELDS:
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
      case INSTITUTION_ID_INVALID_BILLING_ADDRESS:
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
      case INSTITUTION_ID_INVALID_EFT_AND_BILLING_ADDRESS_FIELDS:
        res.status(400).json({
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
        });
        break;
      default:
        res.json({
          paymentToken: "123"
        });
        break;
    }
  });
});

app.post("/checkout/api/v1/directdebit/ach/tokenize", function (req, res) {
  req.on("data", function (data) {
    var body = JSON.parse(data);
    switch(body.routingNumber) {
      case ROUTING_NUMBER_INVALID_ACH_FIELD:
        res.status(400).json({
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
        });
        break;
      default:
        res.json({
          paymentToken: "123"
        });
        break;
    }
  });
});

app.get("/checkout/api/v1/paymentmethods/:currency", function (req, res) {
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
  });
});

app.post("/checkout/api/v1/details", function (req, res) {
  let response;
  req.on("data", (chunk) => {
    const data = JSON.parse(chunk);
    response = {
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
          currency: "EUR"
        },
        {
          paymentMethod: "paypal",
          currency: "EUR",
          accountId: "12341237"
        }
      ]
    };

    if (data.singleUseProfileToken) {
      response.savedCards = [
        {
          lastDigits: "4312",
          cardExpiry: { month: "11", year: "2099", expired: false },
          holderName: "John",
          cardBin: "423456",
          paymentToken: "SC0t42HQlmUjgwiP",
        },
        {
          lastDigits: "123",
          cardExpiry: { month: "2", year: "2090", expired: false },
          holderName: "A",
          cardBin: "414114",
          defaultCardIndicator: true,
          paymentToken: "SCXA2ey53uP5dNe5",
        },
        {
          lastDigits: "321",
          cardExpiry: { month: "05", year: "2095", expired: false },
          cardBin: "923892",
          paymentToken: "SC0t42HQlmUjgwiX",
        },
        {
          lastDigits: "2135",
          cardExpiry: { month: "03", year: "2091", expired: false },
          cardBin: "411111",
          paymentToken: "SCXA2ey53uP5dNeY",
        },
        {
          lastDigits: "9999",
          cardExpiry: { month: "01", year: "2019", expired: true },
          holderName: "Emma",
          cardBin: "923892",
          paymentToken: "SCXA2ey53uP5dNeZ",
        },
      ];
    }

    var merchantEnabled = false;
    var brandsToDeviceFingerprint = [];
    if (data.accountId === 1010054910) {
      merchantEnabled = true;
      brandsToDeviceFingerprint = ["VISA", "MASTERCARD", "MAESTRO"];
    }

    response.threeDSecureV2Details = {
      merchantEnabled: merchantEnabled,
      brandsToDeviceFingerprint: brandsToDeviceFingerprint
    };
    res.json(response);
  });
});

app.post("/checkout/api/v1/card/delete", function(req, res) {
  req.on("data", function(data) {
    let body = JSON.parse(data);

    switch (body.card.paymentToken) {
      case "SC0t42HQlmUjgwiP":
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

      case "SC0t42HQlmUjgwiX":
        res.status(400).json({
          error: {
            code: "9107",
            message: "Single use profile token has expired."
          }});
        break;

      default:
        res.status(204).end();
    }

  });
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
              field: "cardExpiry.year"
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

app.post("/emulator/test_acs", function (req, res) {
  var html = fs.readFileSync("../acs-server-mock.html", "utf8")
  res.send(html)
});

app.post("/checkout/api/v1/apm/paysafecard/tokenize", function (req, res) {
  var apmRedirectUrl = createApmRedirectUrl(req);

  res.status(201).json({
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

app.get("/checkout/api/v1/devicefingerprinting", function (req, res) {
  setTimeout(function () {
    res.json({"threatMetrixOrgId":"zbc6diwi","threatMetrixEnabled":true});
  });
});

app.post("/checkout/api/v1/apm/paypal/tokenize", function (req, res) {
  res.status(201).json({
    "id":"PAY-30R8749937985261RLML3KII",
    "paymentToken": "paypalToken",
    "links": [
      {
        "rel": "self",
        "href": "http://www.paypal.com"
      }
    ]
  });
});

app.post("/checkout/api/v1/log", function (req, res) {
  res.json({});
});

function createApmRedirectUrl(req) {
  var host = req.get('host');
  return "http://" + host + "/internal/dist/apm.html";
}

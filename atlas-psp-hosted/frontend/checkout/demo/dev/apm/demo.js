var url = location.protocol + "//" + location.host;

var API_KEY_DEV = "TWV0aXNJbnRlcmFjU1VUOkItcWEyLTAtNWE0NjBmMDgtMC0zMDJjMDIxNDRjYzkxZjhjY2ZlMzYxM2UxODYxNWM3ODcyMTYxMGNkNzI1YjA1NGEwMjE0NTc3N2ZiYjY4ZjU2NzkxY2M4MDJhMDc2ZDg5ZWRlNTZkMTU3YTE4YQ==";
var API_KEY_DEV2 = "ZmRiODIyZGEtODcwMS00M2M3LTgwMTMtMmRkYzBhYWU3YWU4OkItcWEyLTAtNWM5Y2U1YzctMC0zMDJkMDIxNDYzM2ZjNGRjZjEwMDEyZDFkYzY3MWYzNTI0OWRjYzQ3ZmQwYWMwNjUwMjE1MDA4ODA3YWUxMzI2NjhiMDMzN2VhNWVlMzFmMDM1N2M2NWZkNDE5OWY4";
var API_KEY_QA = "SW50ZXJhY1FhU3V0S2V5OkItcWEyLTAtNWE0ZjRlNWUtMC0zMDJjMDIxNDczMjg2MDk2NGM4NWFmYjgxZDY1ZTRmYTI0ZGY0MDdmNTM0ODg2NjQwMjE0N2QzZTNjMTA3Yzc2MjliOWI5MDk5MGJjOTBhNTBhZmZmNzU1MGViOQ==";
var API_KEY_QA2 = "aWRfMTAwMzU3NjY1MF9jdXN0b21lclByb2ZpbGU6Qi1xYTItMC01ODE4YzdkYy0wLTMwMmMwMjE0MmE1NWI5MzlhNzQ4MWQ3NDZlZjI1Y2ZmOWRlZDRjY2FhMTJkYzljZTAyMTQxM2M5ZjEwN2FkNDM0NWU3Y2E4NjUyOGQ3M2RkNGUwOWVlM2M4YjRh";
var API_KEY_MTEST = "T1QtNjc0NDA6Qi1xYTItMC01ODRlZGJlNy0wLTMwMmMwMjE0NzYwMzlkZjViZmVhNTEwOTgxMzI0MjYxM2U2MzVlMDI4YjQwMGYxYTAyMTQ0NDcyZTJmMWNlZGM1NWVmNTlhODM3YjQ3YjU1NjhjMTljODllNTZh";
var API_KEY_PROD = "T1QtMjA2OkItcDEtMC01ODUyOWM5NS0wLTMwMmMwMjE0MTdhMWY3NmJkOGU0NTQ5MWI0M2VkMWYzYTVmYzJmNGJhNzM5NmEzNTAyMTQxYzJlMjkyMzk4NTM3ZTljNDhmYmUwMThkNGYyZjM4ZDU2ZTQ2OWJl";

var ACCOUNT_ID_QA = 1010054910;
var ACCOUNT_ID_DEV = 1001548810;
var PAYSAFECARD_CONSUMER_ID = "merchantclientid5HzDvoZSodKDJ7X7VQ";

var productionDomains = [
  "www.paysafe.com",
  "paysafe.com",
  "www.hosted.mtl.aka.paysafe.com",
  "hosted.mtl.aka.paysafe.com",
  "www.hosted.iom.aka.paysafe.com",
  "hosted.iom.aka.paysafe.com"
]

var options = {
  amount: 15050,
  currency: "CAD",
  companyName: "Merchant Shop",
  holderName: "John Smith",
  environment: {
	url: url,
	assetsUrl: url
  },
  orderDetails: "Nike shoes, $60",
  accounts: {
    CC: ACCOUNT_ID_QA
  },
  locale: "en_US",
  billingAddress: {
    city: "Pernik",
    country: "CA",
    zip: "2300",
    street: "Ivan Rilski",
    state: "ON",
    street2: "Ivan Rilski 2"
  },
  shippingAddress: {
    recipientName: "Brian Robinson",
    street: "4th Floor",
    street2: "Unit #34",
    city: "San Jose",
    country: "US",
    zip: "95131",
    state: "CA",
  },
  preferredPaymentMethod: "directdebit",
  paymentMethodDetails: {
    paysafecard: { consumerId: PAYSAFECARD_CONSUMER_ID },
    paypal: { shippingPreference: "SET_PROVIDED_ADDRESS" },
  },
  threeDS: {
    authenticationPurpose: "INSTALMENT_TRANSACTION",
    maxAuthorizationsForInstalmentPayment: 5,
    billingCycle: {
      endDate: "2019-12-31",
      frequency: 9999,
    },
    accountId: ACCOUNT_ID_QA,
    merchantUrl: "https://mysite.com",
    deviceFingerprintingId: "123e4567-e89b-12d3-a456-426655440000",
    electronicDelivery: {
      email: "example@example.com",
      isElectronicDelivery: true,
    },
    profile: {
      email: "example@example.com",
      cellPhone: "+154657854697",
      phone: "+154657854697",
    },
    messageCategory: "PAYMENT",
    requestorChallengePreference: "NO_PREFERENCE",
    transactionIntent: "GOODS_OR_SERVICE_PURCHASE",
    initialPurchaseTime: "2019-01-21T14:47:31Z",
    orderItemDetails: {
      preOrderItemAvailabilityDate: "2014-01-26",
      reorderItemsIndicator: "FIRST_TIME_ORDER",
      shippingIndicator: "SHIP_TO_BILLING_ADDRESS",
      preOrderPurchaseIndicator: "MERCHANDISE_AVAILABLE",
    },
    purchasedGiftCardDetails: {
      amount: 1234,
      count: 2,
      currency: "USD",
    },
    userAccountDetails: {
      addCardAttemptsForLastDay: 1,
      changedDate: "2014-01-26",
      changedRange: "DURING_TRANSACTION",
      createdDate: "2014-01-26",
      createdRange: "NO_ACCOUNT",
      passwordChangedDate: "2014-01-26",
      passwordChangedRange: "NO_CHANGE",
      totalPurchasesSixMonthCount: 1,
      transactionCountForPreviousDay: 1,
      transactionCountForPreviousYear: 3,
      suspiciousAccountActivity: true,
      shippingDetailsUsage: {
        initialUsageDate: "2014-01-26",
        initialUsageRange: "CURRENT_TRANSACTION",
        cardHolderNameMatch: true,
      },
      paymentAccountDetails: {
        createdDate: "2014-01-26",
        createdRange: "NO_ACCOUNT",
      },
      userLogin: {
        data: "Some up to 2048 bytes undefined data",
        authenticationMethod: "NO_LOGIN",
        time: "2014-01-26T10:32:28Z",
      },
      travelDetails: {
        departureDate: "2014-01-26",
        passengerFirstName: "John",
        passengerLastName: "Smith",
        origin: "BCN",
        destination: "SOF",
        airlineCarrier: "Wizz air",
        isAirTravel: true,
      },
      priorThreeDSAuthentication: {
        data: "Some up to 2048 bytes undefined data",
        method: "FRICTIONLESS_AUTHENTICATION",
        time: "2014-01-26T10:32:28Z",
        id: "123e4567-e89b-12d3-a456-426655440000",
      }
    }
  },
}

var setupForm = document.getElementById("setup-form");
setupForm.addEventListener("submit", function (evt) {
  evt.preventDefault();
});

var currency = document.getElementById("input-currency");
var locale = document.getElementById("input-locale");
var simulatorInput = document.getElementById("input-simulator");
var paypalInput = document.getElementById("input-paypal");
var profileTokenInput = document.getElementById("input-profile-token");
var showSaveCardCheckboxes = document.getElementById("input-show-save-card");

var apiKey = API_KEY_QA2;
if (productionDomains.indexOf(location.hostname) !== -1
  || /hosted\.paysafe\.com\/(js|checkout)\/.+$/.test(location.href)) {
  apiKey = API_KEY_PROD;
} else if ("hosted.test.paysafe.com" === location.hostname) {
  apiKey = API_KEY_MTEST;
} else if ("api.dev.paysafe.com" === location.hostname) {
  apiKey = API_KEY_DEV;
} else if ("api.preprod.paysafe.com" === location.hostname) {
  apiKey = API_KEY_PREPROD;
}

function setupCheckout() {
  options.currency = currency.value;
  options.locale = locale.value;
  options.singleUseProfileToken = undefined;
  options.showSaveCardCheckboxes = showSaveCardCheckboxes.checked;
  if (profileTokenInput.value !== "") {
    options.singleUseProfileToken = profileTokenInput.value;
  }
  var paymentMethodHeaders = {};

  if (simulatorInput.value) {
    paymentMethodHeaders.simulator = simulatorInput.value;
  }
  if (paypalInput.value) {
    paymentMethodHeaders.paypal = paypalInput.value;
  }
  if (document.getElementById("should-use-threeDS-V2").checked) {
    options.threeDS.useThreeDSecureVersion2 = true
  }
  if (document.getElementById("force-threeDS-V1").checked) {
    options.threeDS.force3DS1 = true
  }
  
  if (Object.keys(paymentMethodHeaders).length > 0) {
    options.paymentMethodHeaders = paymentMethodHeaders;
  }

  paysafe.checkout.setup(apiKey, options, resultCallback, closeCallback);
}

function resultCallback(instance, errorResponse, tokenizationResult) {
  if (errorResponse) {
    console.log("[demo.js] Error response: ", errorResponse);
    if (instance) {
      finishWithDelay(instance.showFailureScreen,
        "Payment declined. Please try again with the same or another instrument.");
    }
  }
  else {
    finishWithDelay(instance.showSuccessScreen,
      "Payment accepted. Expect your goods to be delivered in 3 to 5 business days.");
  }
  console.log("[demo.js] Token: ", tokenizationResult && tokenizationResult.token);
  console.log("[demo.js] Payment method: ", tokenizationResult && tokenizationResult.paymentMethod);
  console.log("[demo.js] Save instrument: ", tokenizationResult && tokenizationResult.saveInstrument);
  console.log("[demo.js] Set instrument as default: ", tokenizationResult && tokenizationResult.setInstrumentAsDefault);
}

function closeCallback(stage) {
  console.log("[demo.js] Close callback: ",stage);
}

function finishWithDelay(flowControl, message) {
  setTimeout(function () { flowControl(message); }, 1000);
}
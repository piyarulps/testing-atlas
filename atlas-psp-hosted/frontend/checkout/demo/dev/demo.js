var url = location.protocol + "//" + location.host;

var API_KEYS = {
  dev: "ZmRiODIyZGEtODcwMS00M2M3LTgwMTMtMmRkYzBhYWU3YWU4OkItcWEyLTAtNWM5Y2U1YzctMC0zMDJkMDIxNDYzM2ZjNGRjZjEwMDEyZDFkYzY3MWYzNTI0OWRjYzQ3ZmQwYWMwNjUwMjE1MDA4ODA3YWUxMzI2NjhiMDMzN2VhNWVlMzFmMDM1N2M2NWZkNDE5OWY4",
  qa: "aWRfMTAwMzU3NjY1MF9jdXN0b21lclByb2ZpbGU6Qi1xYTItMC01ODE4YzdkYy0wLTMwMmMwMjE0MmE1NWI5MzlhNzQ4MWQ3NDZlZjI1Y2ZmOWRlZDRjY2FhMTJkYzljZTAyMTQxM2M5ZjEwN2FkNDM0NWU3Y2E4NjUyOGQ3M2RkNGUwOWVlM2M4YjRh",
  test:
    "T1QtNjc0NDA6Qi1xYTItMC01ODRlZGJlNy0wLTMwMmMwMjE0NzYwMzlkZjViZmVhNTEwOTgxMzI0MjYxM2U2MzVlMDI4YjQwMGYxYTAyMTQ0NDcyZTJmMWNlZGM1NWVmNTlhODM3YjQ3YjU1NjhjMTljODllNTZh",
  prod: "T1QtMjA2OkItcDEtMC01ODUyOWM5NS0wLTMwMmMwMjE0MTdhMWY3NmJkOGU0NTQ5MWI0M2VkMWYzYTVmYzJmNGJhNzM5NmEzNTAyMTQxYzJlMjkyMzk4NTM3ZTljNDhmYmUwMThkNGYyZjM4ZDU2ZTQ2OWJl"
};

var ACCOUNT_IDS = {
    dev: {
      regular: undefined,
      threeDS: 1001548810
    },
    qa: {
      regular: 1003576650,
      threeDS: 1010054910
    },
    test: {
      regular: 1001076770,
      threeDS: 1001165040
    },
    prod: {
      regular: 99988113,
      threeDS: undefined // TODO create new account
    }
};

var PAYSAFECARD_CONSUMER_ID = "merchantclientid5HzDvoZSodKDJ7X7VQ";

var shouldFail = true;

function setupCheckout() {
  var options = {
    amount: 15050,
    currency: "USD",
    companyName: "Merchant Shop",
    holderName: "John Smith",
    environment: {
      url: url,
      assetsUrl: url
    },
    orderDetails: "Nike shoes, $60",
    accounts: getAccounts(),
    locale: "en_US", // en_US, fr_CA
    billingAddress: {
      city: "Pernik",
      country: "CA",
      zip: "2300",
      street: "Ivan Rilski",
      state: "ON",
      street2: "Ivan Rilski 2"
    },
    preferredPaymentMethod: "directdebit",
    paymentMethodDetails: {
      paysafecard: { consumerId: PAYSAFECARD_CONSUMER_ID },
    }
  }

  if (document.getElementById("should-use-threeDS").checked) {
    options.threeDS = {
      useThreeDSecureVersion2: true,
      authenticationPurpose: "INSTALMENT_TRANSACTION",
      maxAuthorizationsForInstalmentPayment: 5,
      billingCycle: {
        endDate: "2019-12-31",
        frequency: 9999,
      },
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
        count: 10,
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
        }
      }
    }
  }
  var profileTokenInput = document.getElementById("input-profile-token");
  if (profileTokenInput.value !== "") {
	options.singleUseProfileToken = profileTokenInput.value;
  }
  options.showSaveCardCheckboxes = document.getElementById("input-show-save-card").checked;
  options.hideAmount = document.getElementById("input-order-total").checked;
  options.maskCvv = document.getElementById("mask-cvv").checked;
  if (document.getElementById("force-threeDS-V1").checked &&
		  document.getElementById("should-use-threeDS").checked) {
    options.threeDS.force3DS1 = true
  }

  paysafe.checkout.setup(getApiKey(), options, resultCallback, closeCallback, modifySavedCardCallback);
}

function resultCallback(instance, errorResponse, tokenizationResult) {
  if (errorResponse) {
    console.log(errorResponse);
    if (instance) {
      finishWithDelay(instance.showFailureScreen,
        "Payment declined. Please try again with the same or another instrument.");
    }
  } else if (shouldFail) {
    finishWithDelay(instance.showFailureScreen, "Payment declined. Please try again with the same or another instrument.");
  } else {
    finishWithDelay(instance.showSuccessScreen, "Payment accepted. Expect your goods to be delivered in 3 to 5 business days.");
  }
  console.log(tokenizationResult && tokenizationResult.token);
  console.log(tokenizationResult && tokenizationResult.paymentMethod);
  console.log("Save instrument: ", tokenizationResult && tokenizationResult.saveInstrument);
  console.log("Set instrument as default: ", tokenizationResult && tokenizationResult.setInstrumentAsDefault);
  shouldFail = !shouldFail;
}

function closeCallback(stage) {
  console.log(stage);
}

function modifySavedCardCallback(instance, callbackParams) {
  console.log(callbackParams);
}

function finishWithDelay(flowControl, message) {
  setTimeout(function () { flowControl(message); }, 1000);
}

function getAccounts() {
  var isThreeDSFlow = document.getElementById("should-use-threeDS").checked;
  var selected = document.getElementById("accountIdChoice").options[document.getElementById("accountIdChoice").selectedIndex].value;
  var accounts = {
    CC: isThreeDSFlow ? ACCOUNT_IDS[selected].threeDS : ACCOUNT_IDS[selected].regular
  }
  if (!accounts.CC) {
    accounts = undefined;
  }
  return accounts;
}

function getApiKey() {
  return API_KEYS[document.getElementById("apiKeyChoice")
  .options[document.getElementById("apiKeyChoice").selectedIndex].value];
}

function charCountUpdate(str) {
  var lng = str.length;
  document.getElementById("char-count").innerHTML = lng;
}
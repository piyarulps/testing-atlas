var url = location.protocol + "//" + location.host;

var API_KEY_QA = "aWRfMTAwMzU3NjY1MF9jdXN0b21lclByb2ZpbGU6Qi1xYTItMC01ODE4YzdkYy0wLTMwMmMwMjE0MmE1NWI5MzlhNzQ4MWQ3NDZlZjI1Y2ZmOWRlZDRjY2FhMTJkYzljZTAyMTQxM2M5ZjEwN2FkNDM0NWU3Y2E4NjUyOGQ3M2RkNGUwOWVlM2M4YjRh";
var API_KEY_MTEST = "T1QtNjc0NDA6Qi1xYTItMC01ODRlZGJlNy0wLTMwMmMwMjE0NzYwMzlkZjViZmVhNTEwOTgxMzI0MjYxM2U2MzVlMDI4YjQwMGYxYTAyMTQ0NDcyZTJmMWNlZGM1NWVmNTlhODM3YjQ3YjU1NjhjMTljODllNTZh";
var API_KEY_PROD = "T1QtMjA2OkItcDEtMC01ODUyOWM5NS0wLTMwMmMwMjE0MTdhMWY3NmJkOGU0NTQ5MWI0M2VkMWYzYTVmYzJmNGJhNzM5NmEzNTAyMTQxYzJlMjkyMzk4NTM3ZTljNDhmYmUwMThkNGYyZjM4ZDU2ZTQ2OWJl";

var ACCOUNT_ID_QA = 1003576650
var ACCOUNT_ID_MTEST = 1001076770
var ACCOUNT_ID_PROD = 99988113;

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
  currency: "USD",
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
  preferredPaymentMethod: "directdebit",
}

var apiKey = API_KEY_QA;
if (productionDomains.indexOf(location.hostname) !== -1
      || /hosted\.paysafe\.com\/(js|checkout)\/.+$/.test(location.href)) {
  apiKey = API_KEY_PROD;
  options.accounts.CC = ACCOUNT_ID_PROD;
} else if (/hosted\.paysafe\.com\/hosted\/.+$/.test(location.href)
      || "hosted.test.paysafe.com" === location.hostname) {
  apiKey = API_KEY_MTEST;
  options.accounts.CC = ACCOUNT_ID_MTEST;
}

var shouldFail = true;

function setupCheckout() {
  paysafe.checkout.setup(apiKey, options, resultCallback, closeCallback);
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
  shouldFail = !shouldFail;
}

function closeCallback(stage) {
  console.log(stage);
}

function finishWithDelay(flowControl, message) {
  setTimeout(function () { flowControl(message); }, 1000);
}

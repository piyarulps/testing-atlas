var API_KEY_TEST = "T1QtNjc0NDA6Qi1xYTItMC01ODRlZGJlNy0wLTMwMmMwMjE0NzYwMzlkZjViZmVhNTEwOTgxMzI0MjYxM2U2MzVlMDI4YjQwMGYxYTAyMTQ0NDcyZTJmMWNlZGM1NWVmNTlhODM3YjQ3YjU1NjhjMTljODllNTZh";

var ACCOUNT_ID_TEST = 1001205220

var options = {
  amount: 15050,
  currency: "CAD",
  companyName: "Loto-Québec",
  holderName: "Chadi Moudallal",
  simulator: "EXTERNAL",
  imageUrl: "https://cdn.worldvectorlogo.com/logos/loto-quebec.svg",
  environment: "TEST",
  orderDetails: "Lotto Ticket",
  accounts: {
    CC: ACCOUNT_ID_TEST
  },
  buttonColor: "#025298",
  locale: "en_US",
  billingAddress: {
    city: "Montreal",
    country: "CA",
    zip: "K0E 1A0",
    street: "St. Paul",
    state: "ON",
  },
  preferredPaymentMethod: "directdebit",
}

function setupCheckout() {
  paysafe.checkout.setup(API_KEY_TEST, options, resultCallback, closeCallback);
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
}

function closeCallback(stage) {
  console.log("[demo.js] Close callback: ",stage);
}

function finishWithDelay(flowControl, message) {
  setTimeout(function () { flowControl(message); }, 1000);
}

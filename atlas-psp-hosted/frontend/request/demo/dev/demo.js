var API_KEYS = {
  "dev": "TWV0aXNJbnRlcmFjU1VUOkItcWEyLTAtNWE0NjBmMDgtMC0zMDJjMDIxNDRjYzkxZjhjY2ZlMzYxM2UxODYxNWM3ODcyMTYxMGNkNzI1YjA1NGEwMjE0NTc3N2ZiYjY4ZjU2NzkxY2M4MDJhMDc2ZDg5ZWRlNTZkMTU3YTE4YQ==",
  "qa": "aWRfMTAwMzU3NjY1MF9jdXN0b21lclByb2ZpbGU6Qi1xYTItMC01ODE4YzdkYy0wLTMwMmMwMjE0MmE1NWI5MzlhNzQ4MWQ3NDZlZjI1Y2ZmOWRlZDRjY2FhMTJkYzljZTAyMTQxM2M5ZjEwN2FkNDM0NWU3Y2E4NjUyOGQ3M2RkNGUwOWVlM2M4YjRh",
  "test": "T1QtNjc0NDA6Qi1xYTItMC01ODRlZGJlNy0wLTMwMmMwMjE0NzYwMzlkZjViZmVhNTEwOTgxMzI0MjYxM2U2MzVlMDI4YjQwMGYxYTAyMTQ0NDcyZTJmMWNlZGM1NWVmNTlhODM3YjQ3YjU1NjhjMTljODllNTZh",
  "prod": "T1QtNTY4OTA6Qi1wMS0wLTU1NGQwNDFhLTAtMzAyYzAyMTQ3NjdlYjk4Y2Y2ZGUxNjRmYzNiZjRiNTllM2Q1NmNkMDhmNzZlNjk2MDIxNDQ2ZGI1NDRhNTliYWM1MWRhYzNhOWI2NWVhYzVjZjU4NjNmZDNjNzY="
};

function getApiKey() {
  return API_KEYS[document.getElementById("apiKeyChoice")
  .options[document.getElementById("apiKeyChoice").selectedIndex].value];
}

function callPaysafeRequest() {
  var options = {
    currency: "USD",
    amount: 1234,
    country: "US",
    label: "Label",
    requestShippingAddress: true,
    requestBillingAddress: true,
    environment: {
      url: location.protocol + "//" + location.host
    }
  };
  try {
    paysafe.request.init(getApiKey(), options)
  } catch (error) {
    console.log(error);
    document.getElementById('result-error').innerHTML = error;
  }
  var appleButtonOptions = {
    paymentMethod: "APPLEPAY",
    selector: "applepay-button",
    color: "black",
    type: "pay",
    supportedNetworks: getSupportedNetworks()
  };

  var shouldSucceed = true;

  paysafe.request.canMakePayment(function (methods, error) {
    if (error) {
      console.log(error);
      document.getElementById('result-error').innerHTML = error;
    } else {
      console.log(methods);
      if (methods.indexOf("APPLEPAY") < 0) {
        console.log("ApplePay not supported");
      } else {
        showButtons();
        document.getElementById("buttonColorChoice").onchange = changeButton;
        document.getElementById("buttonTypeChoice").onchange = changeButton;
      }
    }
  });

  paysafe.request.onTokenization(function (event, error) {
    if (error) {
      console.log("ERROR: ");
      console.log(error);
      document.getElementById('result-error').innerHTML = error;
    } else if (shouldSucceed) {
      console.log("RESULT: ");
      console.log(event.result);
      event.showSuccess();
      shouldSucceed = !shouldSucceed;
    } else {
      console.log("RESULT: ");
      console.log(event.result);
      event.showFailure();
      shouldSucceed = !shouldSucceed;
    }
  });

  function changeButton() {
    var oldButton = document.getElementById("applepay-button");
    document.body.removeChild(oldButton);
    var newButton = document.createElement("DIV");
    newButton.id = "applepay-button";
    document.body.appendChild(newButton);
    var buttonColorChoice = document.getElementById("buttonColorChoice");
    appleButtonOptions.color = buttonColorChoice.options[buttonColorChoice.selectedIndex].value;
    var buttonTypeChoice = document.getElementById("buttonTypeChoice");
    appleButtonOptions.type = buttonTypeChoice.options[buttonTypeChoice.selectedIndex].value;
    showButtons();
  }

  function showButtons() {
    paysafe.request.showButtons([appleButtonOptions], function (displayedPaymentMethods, error) {
      if (error) {
        console.log("Error:");
        console.log(error);
        document.getElementById('result-error').innerHTML = error;
        return;
      }
      console.log("Buttons displayed");
      console.log(displayedPaymentMethods);
    });
  }

  function getSupportedNetworks() {
    var supportedNetworks = [];
    if (document.getElementById("amex").checked) {
      supportedNetworks.push("AMEX")
    }
    if (document.getElementById("visa").checked) {
      supportedNetworks.push("VISA")
    }
    if (document.getElementById("mastercard").checked) {
      supportedNetworks.push("MASTERCARD")
    }
    if (document.getElementById("discover").checked) {
      supportedNetworks.push("DISCOVER")
    }
    if (document.getElementById("interac").checked) {
      supportedNetworks.push("INTERAC")
    }
    return supportedNetworks.length ? supportedNetworks : undefined;
  }
}

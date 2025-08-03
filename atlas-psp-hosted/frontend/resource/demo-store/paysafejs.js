var demoInstance;
var apiKey = "T1QtNjc0NDA6Qi1xYTItMC01ODRlZGJlNy0wLTMwMmMwMjE0NzYwMzlkZjViZmVhNTEwOTgxMzI0MjYxM2U2MzVlMDI4YjQwMGYxYTAyMTQ0NDcyZTJmMWNlZGM1NWVmNTlhODM3YjQ3YjU1NjhjMTljODllNTZh";
var accountId = 1001076770;

function callback(instance, error) {
    if (error) {
        console.log(error);
        document.getElementById("error-label").style.visibility = "visible";
        document.getElementById("error-label").innerHTML = "Failed to initialize Paysafe.js";
    } else {
        demoInstance = instance;
        demoInstance.fields("cvv cardNumber expiryDate").on("valid invalid", handleEvent);
        demoInstance.cardBrandRecognition(handleCardBrandChange);
    }
}

var payNow = document.getElementById("pay-now-button");

if (payNow.addEventListener) {
    payNow.addEventListener("click", clickFunction, false)
} else if (payNow.attachEvent) {
    payNow.attachEvent("onclick", clickFunction)
}

function clickFunction(event) {
    document.getElementById("error-label").style.visibility = "hidden";
    if(payNow.classList.contains("disabled")) {
        return;
    }
    payNow.classList.add("in-action");
    demoInstance.tokenize({
        threeDS: {
            amount: 15900,
            currency: "USD",
            accountId: accountId
        },
        vault: {
            holderName: "Thomas Jenkins"
        }
    }, function(instance, error, result) {
        payNow.classList.remove("in-action");
        if(error) {
            if(error.code === "9003") {
                // Invalid fields: card number,cvv,expiry date.
                var fields = error.displayMessage.substring(16, error.displayMessage.length - 1).split(",");
                for(var i = 0; i < fields.length; i++) {
                    var field = fields[i].replace(" ", "-");
                    document.getElementById(field).classList.add("invalid");
                }
                payNow.classList.add("disabled");
            } else if(error.code !== "9042") {
                document.getElementById("error-label").innerHTML = "Error occurred, please try again.";
                document.getElementById("error-label").style.visibility = "visible";
            }
        } else {
            console.log(result);
            window.location.href = "success.html";
        }
    })
}

function handleEvent(instance, event) {
    console.log(event);
    var eventName = event.type;
    var fieldName = event.target.fieldName;
    var data = "";
    switch(eventName) {
        case "Valid":
            event.target.containerElement.classList.remove("invalid");
            if(instance.areAllFieldsValid()) {
                payNow.classList.remove("disabled");
            }
            break;
        case "Invalid":
            event.target.containerElement.classList.add("invalid");
            payNow.classList.add("disabled");
            break;
    }
}

function handleCardBrandChange(instance, event) {
    switch (event.data.cardBrand) {
        case "MasterCard":
            document.getElementById("card-brand-logo").classList = "card-brand-logo mastercard-logo";
            break;
        case "Visa":
            document.getElementById("card-brand-logo").classList = "card-brand-logo visa-logo";
            break;
        case "Maestro":
            document.getElementById("card-brand-logo").classList = "card-brand-logo maestro-logo";
            break;
        case "American Express":
            document.getElementById("card-brand-logo").classList = "card-brand-logo amex-logo";
            break;
        default:
            document.getElementById("card-brand-logo").classList = "";
            break;
    }
}

function setupForm() {
    var options = {
        environment: "TEST",
        fields: {
            cardNumber: {
                selector: "#card-number",
                placeholder: ""
            },
            cvv: {
                selector: "#cvv",
                placeholder: ""
            },
            expiryDate: {
                selector: "#expiry-date",
                placeholder: ""
            }
        },
        style: {
            input: {
                "font-family": "robotoregular,Helvetica,Arial,sans-serif",
                "font-weight": "normal",
                "font-size": "14px"
            }
        }
    };
    paysafe.fields.setup(apiKey, options, callback);
}

function getParameterByName(name, url) {
    if (!url) url = window.location.href;
    name = name.replace(/[\[\]]/g, "\\$&");
    var regex = new RegExp("[?&]" + name + "(=([^&#]*)|&|#|$)"),
        results = regex.exec(url);
    if (!results) return null;
    if (!results[2]) return '';
    return decodeURIComponent(results[2].replace(/\+/g, " "));
}

setupForm();
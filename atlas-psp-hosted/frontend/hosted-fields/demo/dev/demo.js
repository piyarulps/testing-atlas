var consoleDiv = document.getElementById("console");

var API_KEYS = {
    "dev": "TWV0aXNJbnRlcmFjU1VUOkItcWEyLTAtNWE0NjBmMDgtMC0zMDJjMDIxNDRjYzkxZjhjY2ZlMzYxM2UxODYxNWM3ODcyMTYxMGNkNzI1YjA1NGEwMjE0NTc3N2ZiYjY4ZjU2NzkxY2M4MDJhMDc2ZDg5ZWRlNTZkMTU3YTE4YQ==",
    "qa": "aWRfMTAwMzU3NjY1MF9jdXN0b21lclByb2ZpbGU6Qi1xYTItMC01ODE4YzdkYy0wLTMwMmMwMjE0MmE1NWI5MzlhNzQ4MWQ3NDZlZjI1Y2ZmOWRlZDRjY2FhMTJkYzljZTAyMTQxM2M5ZjEwN2FkNDM0NWU3Y2E4NjUyOGQ3M2RkNGUwOWVlM2M4YjRh",
    "test": "T1QtNjc0NDA6Qi1xYTItMC01ODRlZGJlNy0wLTMwMmMwMjE0NzYwMzlkZjViZmVhNTEwOTgxMzI0MjYxM2U2MzVlMDI4YjQwMGYxYTAyMTQ0NDcyZTJmMWNlZGM1NWVmNTlhODM3YjQ3YjU1NjhjMTljODllNTZh",
    "prod": "T1QtMjA2OkItcDEtMC01ODUyOWM5NS0wLTMwMmMwMjE0MTdhMWY3NmJkOGU0NTQ5MWI0M2VkMWYzYTVmYzJmNGJhNzM5NmEzNTAyMTQxYzJlMjkyMzk4NTM3ZTljNDhmYmUwMThkNGYyZjM4ZDU2ZTQ2OWJl"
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

if (window.addEventListener) {
    window.addEventListener("message", eventListener, false)
} else if (window.attachEvent) {
    window.attachEvent("onmessage", eventListener)
} else if (window.onmessage === null) {
    window.onmessage = eventListener
}
function eventListener(ev) {
    try {
        var data = JSON.parse(ev.data)
        console.log("[" + getCurrentTime() + "][Message]")
        console.log(data);
        var eventName = data.event;
        var message = JSON.stringify(data.message);
        display("Message", eventName, message);
    }
    catch (e) {
        console.log("Failed to parse: " + ev.data)
    }
}

function clearContainer(containerId) {
    var container = document.getElementById(containerId);
    if (container.childNodes.length !== 0) {
        container.removeChild(container.childNodes[0]);
    }
}

document.getElementById("separatorChoice").onchange = setupForm;
document.getElementById("expiryDateChoice").onchange = setupForm;
document.getElementById("optionalCvv").onchange = setupForm;
document.getElementById("maskCvv").onchange = setupForm;
document.getElementById("apiKeyChoice").onchange = function () {
    apiKey = API_KEYS[document.getElementById("apiKeyChoice").options[document.getElementById("apiKeyChoice").selectedIndex].value];
    setupForm();
};

var expiryDateContainer = {
    expiryDate: {
        selector: "#expiryDate",
        placeholder: "**/**",
        accessibilityLabel: "Expiry date",
        accessibilityErrorMessage: "Invalid",
    }
};
var expiryMonthYearContainer = {
    expiryMonth: {
        selector: "#expiryMonth",
        placeholder: "**",
        accessibilityLabel: "Expiry Month"
    },
    expiryYear: {
        selector: "#expiryYear",
        placeholder: "**",
        accessibilityLabel: "Expiry Year"
    }
};

var demoInstance;
var apiKey = API_KEYS["qa"];

function callback(instance, error) {
    if (error) {
        console.log(error)
    } else {
        demoInstance = instance
        addListeners()
        console.log("[" + getCurrentTime() + "][Instance setup]")
        console.log(instance)
    }
}

function addListeners() {
    var fields = "cvv cardNumber";
    fields += demoInstance.fields.hasOwnProperty("expiryDate") ? " expiryDate" : " expiryMonth expiryYear";
    demoInstance.fields(fields).on("focus blur valid invalid fieldValueChange invalidCharacter", handleEvent);
    demoInstance.cardBrandRecognition(handleEvent);
    demoInstance.submit(handleEvent)
}

var payNow = document.getElementById("payNow");

if (payNow.addEventListener) {
    payNow.addEventListener("click", clickFunction, false)
} else if (payNow.attachEvent) {
    payNow.attachEvent("onclick", clickFunction)
}

function clickFunction(event) {
    demoInstance.tokenize({
        threeDS: resolveThreeDS(),
        vault: {
            holderName: "John Smith",
            billingAddress: {
                country: "CA",
                zip: "M5H",
                state: "ON",
                city: "Smiths Falls",
                street: "Aberdeen Ave",
                street2: "No. 96"
            }
        }
    }, function(instance, error, result) {
        console.log("[" + getCurrentTime() + "][Tokenization Callback]")
        console.log(error)
        console.log(result)
        console.log(instance)
        if (error) {
            display("Callback", "Tokenization error", "Code: " + error.code
                + "; Display message: " + error.displayMessage + "; Detailed message: " + error.detailedMessage)
        } else {
            display("Callback", "Token " + result.token)
        }
    })
}

function handleEvent(instance, event) {
    console.log("[" + getCurrentTime() + "][Callback]")
    console.log(event);
    var eventName = event.type;
    var fieldName = event.target.fieldName;
    var data = "";
    if (event.data.cardBrand) {
        data += event.data.cardBrand + " card brand; "
    }
    if (event.data.isEmpty != null) {
        data += event.data.isEmpty ? "empty; " : "not empty; "
    }
    display("Callback", eventName + " from " + fieldName, data);
}

function display(type, header, text) {
    var div = document.createElement("div");
    div.innerHTML = "[" + getCurrentTime() + "][" + type + "] " + header + "<br/>" + text;
    div.style.color = type === "Callback" ? "green" : "grey";
    if (consoleDiv.childNodes.length === 0) {
        consoleDiv.appendChild(div);
    } else {
        consoleDiv.insertBefore(div, consoleDiv.childNodes[0]);
    }
}

function getCurrentTime() {
    var currentDate = new Date();
    var hours = toTwoDigit(currentDate.getHours());
    var minutes = toTwoDigit(currentDate.getMinutes());
    var seconds = toTwoDigit(currentDate.getSeconds());
    return hours + ":" + minutes + ":" + seconds;
}

function toTwoDigit(targetNumber) {
    return targetNumber < 10 ? "0" + targetNumber : targetNumber;
}

function resolveThreeDS() {
    var threeDS = undefined;
    var chosenEnv = ACCOUNT_IDS[document.getElementById("accountIdChoice").value];
    if (document.getElementById("isThreeDs").checked || document.getElementById("isThreeDsV2").checked) {
        threeDS = {
            amount: 5,
            currency: "USD",
            accountId: chosenEnv.regular || undefined
        };
        if (document.getElementById("isThreeDsV2").checked) {
            threeDS.authenticationPurpose = "PAYMENT_TRANSACTION";
            threeDS.useThreeDSecureVersion2 = true;
            threeDS.accountId = chosenEnv.threeDS;
            threeDS.billingCycle = {
                endDate: "2019-12-31",
                frequency: 9999,
            };
            threeDS.electronicDelivery = {
                email: "example@example.com",
                isElectronicDelivery: true,
            };
            threeDS.profile = {
                email: "example@example.com",
                cellPhone: "+154657854697",
                phone: "+154657854697",
            };
            threeDS.messageCategory = "PAYMENT";
            threeDS.requestorChallengePreference = "NO_PREFERENCE";
            threeDS.transactionIntent = "GOODS_OR_SERVICE_PURCHASE";
            threeDS.initialPurchaseTime = "2019-01-21T14:47:31Z";
            threeDS.orderItemDetails = {
                preOrderItemAvailabilityDate: "2014-01-26",
                reorderItemsIndicator: "FIRST_TIME_ORDER",
                shippingIndicator: "SHIP_TO_BILLING_ADDRESS",
                preOrderPurchaseIndicator: "MERCHANDISE_AVAILABLE",
            };
            threeDS.purchasedGiftCardDetails = {
                amount: 1234,
                count: 10,
                currency: "USD",
            };
            threeDS.userAccountDetails = {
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
            };
            if (document.getElementById("forceThreeDsV1").checked) {
            	threeDS.force3DS1 = true;
            }
        }
    }
    return threeDS;
}

function setupFields(cardSeparatorChoice, expiryDateOptionChoice, optionalCvv) {
    var option = {
        environment: {
            url: location.protocol + "//" + location.host,
            assetsUrl: location.protocol + "//" + location.host
        },
        fields: {
            cardNumber: {
                selector: "#cardNumber",
                placeholder: "****************",
                accessibilityLabel: "Card number",
                iframeTitle: "test title",
                accessibilityErrorMessage: "Invalid"
            },
            cvv: {
                selector: "#cvv",
                optional: optionalCvv,
                placeholder: "****",
                accessibilityLabel: "CVV",
                accessibilityErrorMessage: "Invalid",
                mask: document.getElementById("maskCvv").checked
            }
        },
        style: {
            input: {
                "font-family": "robotoregular,Helvetica,Arial,sans-serif",
                "font-weight": "normal",
                "font-size": "14px"
            },
            ".valid:focus": {
                "color": "green"
            }
        }
    };
    option.fields.cardNumber.separator = cardSeparatorChoice;
    switch (expiryDateOptionChoice){
        case "date":
            document.getElementById("expiryDate").style.display = 'block';
            document.getElementById("expiryMonth").style.display = 'none';
            document.getElementById("expiryYear").style.display = 'none';
            option.fields.expiryDate = expiryDateContainer.expiryDate;
            break;
        case "month+year":
            document.getElementById("expiryDate").style.display = 'none';
            document.getElementById("expiryMonth").style.display = 'block';
            document.getElementById("expiryYear").style.display = 'block';
            option.fields.expiryMonth = expiryMonthYearContainer.expiryMonth;
            option.fields.expiryYear = expiryMonthYearContainer.expiryYear;
    }
    return option;
}

var containers = ["cardNumber", "cvv", "expiryDate", "expiryMonth", "expiryYear"];

function setupForm() {
    var cardSeparatorChoice = document.getElementById("separatorChoice").options[document.getElementById("separatorChoice").selectedIndex].value;
    var expiryDateOptionChoice = document.getElementById("expiryDateChoice").options[document.getElementById("expiryDateChoice").selectedIndex].value;
    var optionalCvv = document.getElementById("optionalCvv").checked;
    containers.forEach(clearContainer);
    paysafe.fields.setup(apiKey, setupFields(cardSeparatorChoice,expiryDateOptionChoice, optionalCvv), callback);
}

setupForm();
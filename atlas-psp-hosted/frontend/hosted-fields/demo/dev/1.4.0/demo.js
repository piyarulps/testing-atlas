var consoleDiv = document.getElementById("console");

var API_KEY_QA = "aWRfMTAwMzU3NjY1MF9jdXN0b21lclByb2ZpbGU6Qi1xYTItMC01ODE4YzdkYy0wLTMwMmMwMjE0MmE1NWI5MzlhNzQ4MWQ3NDZlZjI1Y2ZmOWRlZDRjY2FhMTJkYzljZTAyMTQxM2M5ZjEwN2FkNDM0NWU3Y2E4NjUyOGQ3M2RkNGUwOWVlM2M4YjRh";
var API_KEY_MTEST = "T1QtNjc0NDA6Qi1xYTItMC01ODRlZGJlNy0wLTMwMmMwMjE0NzYwMzlkZjViZmVhNTEwOTgxMzI0MjYxM2U2MzVlMDI4YjQwMGYxYTAyMTQ0NDcyZTJmMWNlZGM1NWVmNTlhODM3YjQ3YjU1NjhjMTljODllNTZh";
var API_KEY_PROD = "T1QtMjA2OkItcDEtMC01ODUyOWM5NS0wLTMwMmMwMjE0MTdhMWY3NmJkOGU0NTQ5MWI0M2VkMWYzYTVmYzJmNGJhNzM5NmEzNTAyMTQxYzJlMjkyMzk4NTM3ZTljNDhmYmUwMThkNGYyZjM4ZDU2ZTQ2OWJl";

var ACCOUNT_ID_QA = 1003576650;
var ACCOUNT_ID_MTEST = 1001076770;
var ACCOUNT_ID_PROD = 99988113;

var productionDomains = [
    "www.paysafe.com",
    "paysafe.com",
    "www.hosted.mtl.aka.paysafe.com",
    "hosted.mtl.aka.paysafe.com",
    "www.hosted.iom.aka.paysafe.com",
    "hosted.iom.aka.paysafe.com"
]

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

var expiryDateContainer = {
    expiryDate: {
        selector: "#expiryDate",
        placeholder: "Expiry date"
    }
};
var expiryMonthYearContainer = {
    expiryMonth: {
        selector: "#expiryMonth",
        placeholder: "Expiry Month"
    },
    expiryYear: {
        selector: "#expiryYear",
        placeholder: "Expiry Year"
    }
};

var demoInstance;
var apiKey = API_KEY_QA;
var accountId = ACCOUNT_ID_QA;
if (productionDomains.indexOf(location.hostname) !== -1
  || /hosted\.paysafe\.com\/(js|checkout)\/.+$/.test(location.href)) {
  apiKey = API_KEY_PROD;
  accountId = ACCOUNT_ID_PROD;
} else if (/hosted\.paysafe\.com\/hosted\/.+$/.test(location.href)
  || "hosted.test.paysafe.com" === location.hostname) {
  apiKey = API_KEY_MTEST;
  accountId = ACCOUNT_ID_MTEST;
}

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
        threeDS: {
            amount: 5,
            currency: "USD",
            accountId: accountId
        },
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

function setupFields(cardSeparatorChoice, expiryDateOptionChoice) {
    var option = {
        environment: {
            url: location.protocol + "//" + location.host,
            assetsUrl: location.protocol + "//" + location.host
        },
        fields: {
            cardNumber: {
                selector: "#cardNumber",
                placeholder: "Card number"
            },
            cvv: {
                selector: "#cvv",
                placeholder: "Cvv"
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
        },
        initializationTimeout: 5000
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
    containers.forEach(clearContainer);
    paysafe.fields.setup(apiKey, setupFields(cardSeparatorChoice,expiryDateOptionChoice), callback);
}

setupForm();
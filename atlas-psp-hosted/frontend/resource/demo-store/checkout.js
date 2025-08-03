var options = {
    amount: 159,
    currency: "USD",
    imageUrl: "https://hosted.paysafe.com/hosted/resource/demo-store/images/logo.png",
    companyName: "PAYS store",
    holderName: "Thomas Jenkins",
    environment: "TEST",
    orderDetails: "Gold check watch",
    accounts: {
        CC: 1001076770
    },
    locale: "en_US",
    buttonColor: "#c29c6d"
}

var count = 1;
var apiKey = "T1QtNjc0NDA6Qi1xYTItMC01ODRlZGJlNy0wLTMwMmMwMjE0NzYwMzlkZjViZmVhNTEwOTgxMzI0MjYxM2U2MzVlMDI4YjQwMGYxYTAyMTQ0NDcyZTJmMWNlZGM1NWVmNTlhODM3YjQ3YjU1NjhjMTljODllNTZh";

function setupCheckout() {
    document.getElementById("checkout-error-label").style.visibility = "hidden";
    options.amount = count * price * 100;
    paysafe.checkout.setup(apiKey, options, function(instance, error, result) {
        if(error) {
            console.log(error);
            document.getElementById("checkout-error-label").style.visibility = "visible";
        } else {
            window.location.href = "success.html";
        }
    });
}

function addWatch() {
    if (count < 5) {
        count++;
        updatePriceAndCountLabels();
    }
}

function removeWatch() {
    if (count > 1) {
        count--;
        updatePriceAndCountLabels();
    }
}

function updatePriceAndCountLabels() {
    document.getElementById("watch-count").innerHTML = count;
    document.getElementsByClassName("price")[0].innerHTML = "$" + (count * price);
}
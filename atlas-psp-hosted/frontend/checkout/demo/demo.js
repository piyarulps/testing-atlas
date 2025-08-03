function paymentInProgress() {
    $("#body").addClass("inActive");
    $(".processingContainer").show();
}

function processPayment() {
    $("#body").removeClass("inActive");
    $(".processingContainer").hide();
    if(localStorage.getItem("Pay") === "true"){
        closePopupWindow();
        $(".failedPayMessage").hide();
        $(".successPayMessage").show();
        localStorage.clear();
    }
    else {
        closePopupWindow();
        $(".successPayMessage").hide();
        $(".failedPayMessage").show();
    }
}

function closePopupWindow() {
    $(".window-background").fadeOut();
    $(".window-popup").slideUp(300)
}

$(document).ready(function() {
    $("#payNow").click(function () {
        $(".window-background").fadeIn();
        $(".window-popup").slideDown(300);
    });
    $(".window-background").click(function () {
        closePopupWindow();
    });
    $(".imgSofort").on("click", function () {
        var newWindow = window.open("sofort.html");
        paymentInProgress();
        newWindow.addEventListener("DOMContentLoaded",function () {
            newWindow.onunload = processPayment;
        });
    });
    $("#payment").click(function () {
        localStorage.setItem("Pay","true");
        window.close();
    });
});
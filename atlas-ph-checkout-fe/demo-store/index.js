(function init() {
  var description,
    PAYSAFECARD_CONSUMER_ID,
    PAYSAFECASH_CONSUMER_ID,
    VIPPREFERRED_CONSUMER_ID,
    DIRECTDEBIT_CONSUMER_ID,
    url,
    options,
    apiKey,
    serverApiKey,
    apiKeysMap,
    serverApiKeysMap,
    loaderContainer,
    loginForm,
    userNameEle,
    passwordEle,
    userInfo,
    merchantCustomerId,
    singleUseCustomerToken,
    orderContainer,
    orderInfoElement,
    userInfoContainer,
    orderInfoMessage,
    withdrawInfoMessage,
    expiryTimerRef,
    activeApiCallsCount = 0,
    firstWatchItem,
    SIGHTLINE_CONSUMER_ID,
    SIGHTLINE_SSN,
    SKRILL_CONSUMER_ID,
    INSTANTACH_CONSUMER_ID,
    INSTANTACH_PAYMENT_ID,
    NETELLER_CONSUMER_ID,
    PAYPAL_CONSUMERID

  loaderContainer = document.querySelector(".loader-container");
  loginForm = document.querySelector(".login-form");
  userNameEle = document.querySelector("[name='username']");
  passwordEle = document.querySelector("[name='password']");
  orderContainer = document.getElementById("order-container");
  orderInfoElement = document.getElementById("order-id-details");
  userInfoContainer = document.querySelectorAll(".user-info-container");
  orderInfoMessage = document.querySelector(".checkout-success-message");
  withdrawInfoMessage = document.querySelector(".checkout-withdraw-success-message");
  firstWatchItem = document.querySelector(".watch-item");

  apiKeysMap = API_KEY_CONFIG.client;
  serverApiKeysMap = API_KEY_CONFIG['client.private'];

  PAYSAFECARD_CONSUMER_ID = "merchantntid5HDvoZSodKDJ7X7VQ";
  PAYSAFECASH_CONSUMER_ID = "123456";
  SIGHTLINE_CONSUMER_ID = "123456";
  SIGHTLINE_SSN = '123456789';
  SIGHTLINE_LAST4SSN = '1789';
  SKRILL_CONSUMER_ID = "atlas-unity@outlook.com";
  INSTANTACH_CONSUMER_ID = "greg@mailinator.com";
  INSTANTACH_PAYMENT_ID = "123456";
  VIPPREFERRED_CONSUMER_ID = "123451278";
  NETELLER_CONSUMER_ID = "net@atlas.com";
  PAYPAL_CONSUMERID = "sb-cpfxo1472281@personal.example.com";
  DIRECTDEBIT_CONSUMER_ID = "100146112";


  url = location.origin;
  window.proxyDomain = window.proxyDomain || url;

  apiKey = apiKeysMap[window.proxyDomain] || apiKeysMap["http://localhost:3000"];
  serverApiKey = serverApiKeysMap[window.proxyDomain] || serverApiKeysMap["http://localhost:3000"];

  var urls = {
    get_customer: url + "/paymenthub/v1/customers?merchantCustomerId={merchantCustomerId}",
    create_customer: url + "/paymenthub/v1/customers",
    create_customer_temporary_token: url + "/paymenthub/v1/customers/{tokenId}/singleusecustomertokens",
    make_payment: url + "/paymenthub/v1/payments",
    original_credit: url + "/paymenthub/v1/originalcredits",
    standalone_credit: url + "/paymenthub/v1/standalonecredits",
  };

  options = {
    currency: "USD",
    amount: 0000,
    singleUseCustomerToken: singleUseCustomerToken,
    locale: "en_US",
    displayPaymentMethods: [
      "card",
      "skrill",
      "paysafecard",
      "neteller",
      "paysafecash",
      "instantach",
      "sightline",
      "vippreferred",
      "ach",
      "eft",
      "interac",
      "paypal"
    ],
    customer: {
      firstName: "Nrupal",
      lastName: "Das",
      email: "test@atlas.com",
      phone: "5555345456",
      dateOfBirth: {
        day: 01,
        month: 07,
        year: 1990
      }
    },
    billingAddress: {
      nickName: "John Dee",
      street: "20735 Stevens Creek Blvd",
      street2: "Montessori",
      city: "Cupertino",
      zip: "95014",
      country: "US",
      state: "CA"
    },
    environment: {
      url: url,
      assetsUrl: url
    },
    threeDs: {
      deviceChannel: "BROWSER",
      merchantUrl: window.location.href
    },
    merchantRefNum: getMerchantRefNum(),
    merchantDescriptor: {
      dynamicDescriptor: "Test Description",
      phone: "123456"
    },
    shippingDetails: {
      "recipientName": "Vishnu",
      "street": "20735 Stevens Creek Blvd",
      "street2": "Montessori",
      "city": "Cupertino",
      "zip": "95014",
      "country": "US",
      "state": "CA"
    },
    canEditAmount: true,
    simulator: DEMO_STORE_CONFIG.simulator,
    paymentMethodDetails: {
      paysafecard: { consumerId: PAYSAFECARD_CONSUMER_ID },
      paysafecash: { consumerId: PAYSAFECASH_CONSUMER_ID },
      sightline: { consumerId: SIGHTLINE_CONSUMER_ID, ssn: '234454012' },
      vippreferred: { consumerId: VIPPREFERRED_CONSUMER_ID },
      directdebit: { consumerId: DIRECTDEBIT_CONSUMER_ID },
      skrill: {
        consumerId: SKRILL_CONSUMER_ID,
        emailSubject: "Payout for XYZ",
        emailMessage: "Note for email here"
      },
      instantach: {
        consumerId: INSTANTACH_CONSUMER_ID,
        emailSubject: "Payout for XYZ",
        emailMessage: "Note for email here",
        paymentId: INSTANTACH_PAYMENT_ID
      },
      neteller: {
        consumerId: NETELLER_CONSUMER_ID,
        recipientDescription: "logo_url_alt_text",
        logoUrl: "http://www.atlas.com/icon.jpg"
      },
      paypal: {
        consumerId: PAYPAL_CONSUMERID,
        recipientType: 'PAYPAL_ID'
      },
      interac: {
        merchantId: "0003MONOPT3705",
        storeId: "store3",
        apiKey: "yesguy"
      }
    }
  };

  function showEle(element) {
    if (element.length) {
      var elements = [].slice.call(element, 0);
      for (var i = 0; i < elements.length; i++) {
        elements[i].classList.remove("hidden");
      }
    } else {
      element.classList.remove("hidden");
    }
  }

  function hideEle(element) {
    if (element.length) {
      var elements = [].slice.call(element, 0);
      for (var i = 0; i < elements.length; i++) {
        elements[i].classList.add("hidden");
      }
    } else {
      element.classList.add("hidden");
    }
  }

  window.login = function login(event) {
    event.preventDefault();
    doLogin(function (error, response) {
      if (error) {
        console.log(error);
        showEle(loginForm);
        hideEle(loaderContainer);
        alert(error.error);
        return;
      }
      userInfo = response;
      localStorage.setItem("_pays_store_user", userInfo._id);
      localStorage.setItem("_pays_store_login_complete", true);
      setupOptionsAfterLogin(userInfo);
      showEle(userInfoContainer);
      hideEle(loaderContainer);
    });
  };

  window.withdraw = function withdraw() {
    options.payout = true;
    options.payoutConfig = {
      maximumAmount: 100000
    }
    options.singleUseCustomerToken = singleUseCustomerToken;
    options.merchantRefNum = getMerchantRefNum();
    options.amount = 10000;
    options.paymentMethodDetails.instantach.paymentId = INSTANTACH_PAYMENT_ID;
    showEle(loaderContainer);
    atlas.checkout.setup(apiKey, options, function (instance, error, result) {
      if (instance) {
        instance.close();
      }
      if (error) {
        console.error(error);
        hideEle(loaderContainer);
        alert((error && error.detailedMessage) || "Checkout initialization failed");
        return;
      }
      console.log(result);
      if (['CARD'].indexOf(result.paymentMethod) === -1) {
        callStandaloneCreditsAPI(result);
      } else {
        callOriginalCreditsAPI(result);
      }
    }, function (stage, expired) {
      hideEle(loaderContainer);
    });
  }

  function callOriginalCreditsAPI(result) {
    var url = urls.original_credit;
    var body = {
      merchantRefNum: options.merchantRefNum,
      amount: result.amount,
      currencyCode: options.currency,
      paymentHandleToken: result.paymentHandleToken,
      customerIp: "172.0.0.1",
      customerId: undefined,
      description: "winning payment from iGaming Website"
    };
    if (merchantCustomerId) {
      body.customerId = merchantCustomerId;
    }
    request(url, "POST", body, function (error, response) {
      if (error) {
        alert("Original Credit Transaction failed");
        console.log(error);
        hideEle(loaderContainer);
        return;
      }
      if (response.status === "FAILED") {
        console.log(response);
        alert("Original Credit Transaction failed");
        hideEle(loaderContainer);
      } else {
        showWithdrawSuccessPage(response);
      }
    });
  }

  function callStandaloneCreditsAPI(result) {
    var url = urls.standalone_credit;
    var body = {
      merchantRefNum: options.merchantRefNum,
      amount: result.amount,
      currencyCode: options.currency,
      paymentHandleToken: result.paymentHandleToken,
      customerIp: "172.0.0.1",
      customerId: undefined,
      description: "winning payment from iGaming Website"
    };
    request(url, "POST", body, function (error, response) {
      if (error) {
        alert("Standalone Credit Transaction failed");
        console.log(error);
        hideEle(loaderContainer);
        return;
      }
      showWithdrawSuccessPage(response);
    });
  }

  launchCheckout = function launchCheckout(price, details, currency) {
    if (activeApiCallsCount != 0) {
      return;
    }
    merchantCustomerId = null;
    options.merchantRefNum = getMerchantRefNum();
    function openCheckout() {
      options.currency = currency;
      options.amount = price;
      options.payout = false;
      options.singleUseCustomerToken = singleUseCustomerToken;
      description = details;
      if (!doesThisPriceNeedsBillingAddress(price)) {
        delete options.billingAddress;
      }
      atlas.checkout.setup(apiKey, options, function (instance, error, result) {
        if (instance) {
          instance.close();
        }
        if (error) {
          console.log(error);
          hideEle(loaderContainer);
          alert((error && error.detailedMessage) || "Checkout initialization failed");
          return;
        }
        console.log(result);
        makePaymentWithPaymentHandleToken(result);
      }, function (stage, expired) {
        // hideEle(loaderContainer);
        fetchSingleUseToken(userInfo._id, true);
      });
    }
    showEle(loaderContainer);
    openCheckout();
  }

  function makePaymentWithPaymentHandleToken(result) {
    showEle(loaderContainer);
    doPayment(result, function (error, response) {
      if (error) {
        alert("Payment failed");
        console.log(error);
        hideEle(loaderContainer);
        return;
      }
      if (response.paymentType === "PAYSAFECASH" && response.status === "PROCESSING") {
        showOrderSuccessPage(response);
      } else if (response.status === "COMPLETED") {
        showOrderSuccessPage(response);
      } else {
        console.log(response);
        alert("Payment failed");
        hideEle(loaderContainer);
      }
    });
  }

  function noClickDelay(el) {
    this.element = el;
    if (window.Touch) this.element.addEventListener("touchstart", this, false);
  }

  noClickDelay.prototype = {
    handleEvent: function (e) {
      switch (e.type) {
        case "touchstart": this.onTouchStart(e); break;
        case "touchmove": this.onTouchMove(e); break;
        case "touchend": this.onTouchEnd(e); break;
      }
    },

    onTouchStart: function (e) {
      e.preventDefault();
      this.moved = false;

      this.element.addEventListener("touchmove", this, false);
      this.element.addEventListener("touchend", this, false);
    },

    onTouchMove: function (e) {
      this.moved = true;
    },

    onTouchEnd: function (e) {
      this.element.removeEventListener("touchmove", this, false);
      this.element.removeEventListener("touchend", this, false);

      if (!this.moved) {
        var theEvent = document.createEvent("MouseEvents");
        theEvent.initEvent("click", true, true);
        this.element.dispatchEvent(theEvent);
      }
    }
  };

  var watches = document.getElementsByClassName("watch-item");

  for (var idx = 0; idx < watches.length; idx++) {
    noClickDelay(watches[idx]);
  }

  function doLogin(callback) {
    var body = {
      user_name: userNameEle.value,
      password: passwordEle.value
    };
    hideEle(loginForm);
    showEle(loaderContainer);
    var validLogin = body.user_name.replace("user", "") === body.password.replace("password", "");
    validLogin = validLogin && body.user_name.indexOf("user") === 0 && body.password.indexOf("password") === 0;
    if (validLogin) {
      doFetchCustomerTempToken(body.user_name, function (error, response) {
        if (!error) {
          singleUseCustomerToken = response.id;
        }
        callback(null, {
          _id: body.user_name,
          user_name: body.user_name
        });
      });
    } else {
      setTimeout(function () {
        callback({
          error: "Invalid credentials, these should of format user---, password---"
        }, null);
      }, 2000);
    }
  }

  function doFetchCustomerTempToken(userId, callback) {
    var url = urls.get_customer.replace("{merchantCustomerId}", userId);
    hideEle(loginForm);
    showEle(loaderContainer);
    request(url, "GET", undefined, function (err, response) {
      if (err) {
        hideEle(loaderContainer);
        callback(err, null);
        return;
      }
      url = urls.create_customer_temporary_token.replace("{tokenId}", response.id);
      request(url, "POST", {
        paymentTypes: ["CARD", "VIPPREFERRED", "SIGHTLINECARD", "ACH", "EFT"]
      }, function (err, response) {
        if (err) {
          hideEle(loaderContainer);
          callback(err, null);
          return;
        }
        merchantCustomerId = response.profileId;
        setupExpiryTimer();
        callback(null, {
          id: response.singleUseCustomerToken
        });
      });
    });
  }

  function doPayment(result, callback) {
    var url = urls.make_payment;
    var body = {
      merchantRefNum: options.merchantRefNum,
      amount: result.amount,
      currencyCode: options.currency,
      dupCheck: false,
      settleWithAuth: false,
      paymentHandleToken: result.paymentHandleToken,
      customerIp: "172.0.0.1",
      merchantCustomerId: undefined,
      customerId: undefined,
      description: description
    };
    if (result.paymentMethod === "NETELLER") {
      body.dupCheck = true;
    }
    if (["VIPPREFERRED", "SKRILL", "SIGHTLINE", "INSTANTACH", "NETELLER", "ACH", "EFT", "PAYPAL"].indexOf(result.paymentMethod) > -1) {
      body.settleWithAuth = true;
    }
    if (merchantCustomerId) {
      body.customerId = merchantCustomerId;
    } else {
      body.merchantCustomerId = userInfo._id;
    }
    request(url, "POST", body, callback);
  }

  function doCreateCustomer(payload, callback) {
    var url = urls.create_customer;
    var body = {
      paymentHandleTokenFrom: payload.paymentHandleTokenFrom,
      merchantCustomerId: payload.merchantCustomerId
    };
    request(url, "POST", body, callback);
  }

  function request(url, method, body, callback) {
    var request = new XMLHttpRequest();
    request.onload = function () {
      var response;
      if (this.readyState !== 4) {
        return;
      }
      try {
        response = JSON.parse(this.responseText);
      } catch (ex) {
        --activeApiCallsCount;
        return callback({
          error: ex.message,
          stack: ex.stack
        }, null);
      }
      if (this.status < 400) {
        --activeApiCallsCount;
        callback(null, response);
      } else {
        --activeApiCallsCount;
        callback(response, null);
      }
    };
    request.open(method, url, true);
    request.setRequestHeader("content-type", "application/json");
    request.setRequestHeader("Authorization", "Basic " + serverApiKey);
    // if (url.indexOf("payments") > -1) {
    //   request.setRequestHeader("live-mode", true);
    //   request.setRequestHeader("simulator", DEMO_STORE_CONFIG.simulator);
    // }
    request.send(JSON.stringify(body));
    ++activeApiCallsCount;
  }

  function scrollToTop() {
    setTimeout(function () {
      scrollTo(0, 0);
    });
  }

  function autoLoginInCaseOfPreviousLogin() {
    var user = localStorage.getItem("_pays_store_user");
    var isLoggedIn = localStorage.getItem("_pays_store_login_complete");
    if (isLoggedIn) {
      userInfo = {
        _id: user,
        userName: user
      };
      setupOptionsAfterLogin(userInfo);
      showEle(loaderContainer);
      doFetchCustomerTempToken(userInfo._id, function (error, response) {
        if (!error) {
          singleUseCustomerToken = response.id;
        }
        hideEle(loaderContainer);
        showEle(userInfoContainer);
        hideEle(loginForm);
      });
    } else {
      showEle(loginForm);
    }
  }

  function padToFour(number) {
    var variable;
    if (number <= 9999) {
      variable = "000" + number;
      variable = variable.slice(-4);
    } else {
      variable = number;
    }
    return variable;
  };



  function setupOptionsAfterLogin(userInfo) {
    var elements = [].slice.call(userInfoContainer, 0);
    for (var i = 0; i < elements.length; i++) {
      elements[i].querySelector("#user-name").textContent = userInfo._id;
    }
    // let padToFour = number => number <= 9999 ? `000${number}`.slice(-4) : number;
    options.paymentMethodDetails.sightline.consumerId = "12345" + padToFour(userInfo._id.substring(4));
    options.paymentMethodDetails.sightline.ssn = "12345" + padToFour(userInfo._id.substring(4));
    options.paymentMethodDetails.vippreferred.consumerId = "12345" + padToFour(userInfo._id.substring(4));
    if (+userInfo._id.charAt(userInfo._id.length - 1) === 0) {
      options.billingAddress.street = "100";
    } else {
      options.billingAddress.street = "20735 Stevens Creek Blvd";
    }
  }


  autoLoginInCaseOfPreviousLogin();

  window.logOut = function logOut() {
    localStorage.removeItem("_pays_store_user");
    localStorage.removeItem("_pays_store_login_complete");
    window.location.reload();
  };



  function showOrderSuccessPage(response) {
    if (response) {
      orderInfoElement.textContent = orderInfoElement.textContent.replace("{orderId}", response.merchantRefNum);
      showEle(orderContainer);
      showEle(orderInfoMessage);
    }
    fetchSingleUseToken(userInfo._id);
    if (response.paymentType && response.paymentType === "INSTANTACH") {
      INSTANTACH_PAYMENT_ID = response.id;
    }
  }

  function showWithdrawSuccessPage(response) {
    if (response) {
      showEle(orderContainer);
      showEle(withdrawInfoMessage);
    }
    fetchSingleUseToken(userInfo._id);
  }

  function getMerchantRefNum() {
    return (+(new Date())).toString()
  }

  window.closeOrderDetails = function closeOrderDetails() {
    hideEle(orderContainer);
    hideEle(orderInfoMessage);
    hideEle(withdrawInfoMessage);
    scrollToTop();
  };

  function doesThisPriceNeedsBillingAddress(price) {
    return [].indexOf(price) === -1;
  }

  function setupExpiryTimer() {
    clearTimeout(expiryTimerRef);
    expiryTimerRef = setTimeout(function () {
      location.reload();
    }, 1000 * 60 * 15);
  }

  function fetchSingleUseToken(userId, addDelay) {
    function initiateApiCall() {
      doFetchCustomerTempToken(userId, function (error, response) {
        if (!error) {
          singleUseCustomerToken = response.id;
        }
        hideEle(loaderContainer);
      });
    }
    if (merchantCustomerId && !addDelay) {
      initiateApiCall();
    } else {
      setTimeout(function () {
        initiateApiCall();
      }, 2000);
    }
  }

  var modal = document.getElementById("myModal");
  window.editOptions = function () {
    modal.style.display = "block";
    var modelContainer = document.getElementById("model-container");
    /************************Billing Address***************************** */
    var addressContainer = this.document.getElementById("billing-address");
    addressContainer.innerHTML = "";
    let addressArray = [];
    addressArray = Object.keys(options.billingAddress);
    for (var i = 0; i < addressArray.length; i++) {

      var fieldWrap = document.createElement("div");
      fieldWrap.setAttribute("class", "row form-group")

      var label = this.document.createElement("label");
      label.setAttribute("class", "col-md-2");
      label.innerHTML = addressArray[i];

      var elemWrap = document.createElement("div");
      elemWrap.setAttribute("class", "col-md-9");

      var elem = document.createElement("input");
      elem.setAttribute('type', "text");
      elem.setAttribute('id', addressArray[i]);
      elem.setAttribute('value', options.billingAddress[addressArray[i]]);
      elem.setAttribute("class", "form-control");
      elem.addEventListener("change", function (event) {
        options.billingAddress[this.id] = this.value;
      });

      elemWrap.appendChild(elem);
      fieldWrap.appendChild(label);
      fieldWrap.appendChild(elemWrap);
      addressContainer.appendChild(fieldWrap);
    }

    /*********************************MISC**********************************/
    var miscContainer = this.document.getElementById("miscOptions");
    miscContainer.innerHTML = "";

    var fieldWrapSim = document.createElement("div");
    fieldWrapSim.setAttribute("class", "row form-group");

    var labelSim = this.document.createElement("label");
    labelSim.setAttribute("class", "col-md-2");
    labelSim.innerHTML = "Simulator";

    var elemWrapSim = document.createElement("div");
    elemWrapSim.setAttribute("class", "col-md-9");

    var elemSim = document.createElement("input");
    elemSim.setAttribute('type', "text");
    elemSim.setAttribute('id', "simulator");
    elemSim.setAttribute('value', options.simulator);
    elemSim.setAttribute("class", "form-control");
    elemSim.addEventListener("change", function (event) {
      options.simulator = this.value;
    });

    elemWrapSim.appendChild(elemSim);
    fieldWrapSim.appendChild(labelSim);
    fieldWrapSim.appendChild(elemWrapSim);
    miscContainer.appendChild(fieldWrapSim);

    /*********************************Token**********************************/
    var tokenContainer = this.document.getElementById("token");
    tokenContainer.innerHTML = "";

    var fieldWrapToken = document.createElement("div");
    fieldWrapToken.setAttribute("class", "row form-group");

    var labelToken = this.document.createElement("label");
    labelToken.setAttribute("class", "col-md-2");
    labelToken.innerHTML = "Single Use Customer Token";

    var elemWrapToken = document.createElement("div");
    elemWrapToken.setAttribute("class", "col-md-9");

    var elemToken = document.createElement("input");
    elemToken.setAttribute('type', "text");
    elemToken.setAttribute('id', "singleUseCustomerToken");
    elemToken.setAttribute('value', singleUseCustomerToken);
    elemToken.setAttribute("class", "form-control");
    elemToken.addEventListener("change", function (event) {
      singleUseCustomerToken = this.value;
    });

    elemWrapToken.appendChild(elemToken);
    fieldWrapToken.appendChild(labelToken);
    fieldWrapToken.appendChild(elemWrapToken);
    tokenContainer.appendChild(fieldWrapToken);

    /*********************************API Key**********************************/
    var KeyContainer = this.document.getElementById("apiKey");
    KeyContainer.innerHTML = "";

    var fieldWrapKey = document.createElement("div");
    fieldWrapKey.setAttribute("class", "row form-group");

    var labelKey = this.document.createElement("label");
    labelKey.setAttribute("class", "col-md-2");
    labelKey.innerHTML = "API Key";

    var elemWrapKey = document.createElement("div");
    elemWrapKey.setAttribute("class", "col-md-9");

    var elemKey = document.createElement("input");
    elemKey.setAttribute('type', "text");
    elemKey.setAttribute('id', "apiKey");
    elemKey.setAttribute('value', apiKey);
    elemKey.setAttribute("class", "form-control");
    elemKey.addEventListener("change", function (event) {
      apiKey = this.value;
    });

    elemWrapKey.appendChild(elemKey);
    fieldWrapKey.appendChild(labelKey);
    fieldWrapKey.appendChild(elemWrapKey);
    KeyContainer.appendChild(fieldWrapKey);

    /************************Payment methods***************************** */
    var pmContainer = this.document.getElementById("payment-methods");
    pmContainer.innerHTML = "";
    let pmKeys, pmValues = [];
    pmKeys = Object.keys(options.paymentMethodDetails);
    pmValues = Object.values(options.paymentMethodDetails);
    pmHeading = document.createElement("b");
    pmHeading.innerHTML = "Payment Method Details";

    addpm = document.createElement("button");
    addpm.innerHTML = "Add Payment Method";
    addpm.setAttribute("class", "btn btn-primary");
    addpm.setAttribute("style", "margin-left: 10px; margin-bottom: 10px;");
    addpm.addEventListener("click", function (event) {
      options.paymentMethodDetails['paymentMethod'] = {
        key: 'value'
      }
      window.editOptions();
    });
    pmheadWraop = document.createElement("div");
    pmheadWraop.appendChild(pmHeading);
    pmheadWraop.appendChild(addpm);

    pmContainer.appendChild(pmheadWraop);
    // pmContainer.appendChild(addpm);

    for (var i = 0; i < pmKeys.length; i++) {
      var heading = document.createElement("input");
      heading.setAttribute("style", "background-color: #dedede; padding: 10px; border-radius: 5px; border: 1px solid black; width: 25%");
      heading.setAttribute("type", "text");
      heading.setAttribute("value", pmKeys[i]);
      heading.setAttribute("id", "heading-" + pmKeys[i]);
      heading.addEventListener("change", function (event) {
        const temp = options.paymentMethodDetails[this.id.split("-")[1]];
        options.paymentMethodDetails[this.value] = temp;
        delete options.paymentMethodDetails[this.id.split("-")[1]];
        window.editOptions();
      });

      var removepm = document.createElement("button");
      removepm.innerText = "Remove " + pmKeys[i] + "  X ";
      removepm.setAttribute("style", "float: right; margin-right: 424px; color: red; border: 1px solid red; background-color: white; ");
      removepm.setAttribute("id", "pm-" + pmKeys[i]);
      removepm.addEventListener("click", function (event) {
        delete options.paymentMethodDetails[this.id.split("-")[1]];
        window.editOptions();
      });

      var addbtn = document.createElement("button");
      addbtn.innerText = "Add Property";
      addbtn.setAttribute("id", "b" + i);
      addbtn.setAttribute("class", "btn btn-info");
      addbtn.setAttribute("style", "float: right; margin-top: -50px;");
      addbtn.addEventListener("click", function (event) {
        const pm = pmKeys[event.target.id[1] * 1];
        options.paymentMethodDetails[pm].key = "value";
        window.editOptions();
      })

      pmContainer.appendChild(removepm);
      pmContainer.appendChild(heading);
      pmContainer.appendChild(addbtn);

      methodKeys = Object.keys(pmValues[i]);
      methodValues = Object.values(pmValues[i]);
      for (var j = 0; j < methodValues.length; j++) {

        var fieldWrap = document.createElement("div");
        fieldWrap.setAttribute("class", "row form-group")

        var label = this.document.createElement("input");
        label.setAttribute('type', "text");
        label.setAttribute('id', "k-" + pmKeys[i] + "-" + methodKeys[j]);
        label.setAttribute("class", "col-md-2");
        label.setAttribute("style", "    height: 35px; border: 1px solid #bdbcbc; border-radius: 4px;");
        label.setAttribute('value', methodKeys[j]);
        label.addEventListener("change", function (event) {
          const obj1 = this.id.split("-")[1];
          const obj2 = this.id.split("-")[2];
          const temp = options.paymentMethodDetails[obj1][obj2];
          delete options.paymentMethodDetails[obj1][obj2];
          options.paymentMethodDetails[obj1][this.value] = temp;
        });


        var elementWrap = document.createElement("div");
        elementWrap.setAttribute("class", "col-md-9");

        var elementt = document.createElement("input");
        elementt.setAttribute('type', "text");
        elementt.setAttribute('id', pmKeys[i] + "-" + methodKeys[j]);
        elementt.setAttribute('value', methodValues[j]);
        elementt.setAttribute("class", "form-control");
        elementt.addEventListener("change", function (event) {
          const obj1 = this.id.split("-")[0];
          const obj2 = this.id.split("-")[1];
          options.paymentMethodDetails[obj1][obj2] = this.value;
        });

        var closebtn = this.document.createElement("button");
        closebtn.innerText = "X";
        closebtn.setAttribute('id', "d-" + pmKeys[i] + "-" + methodKeys[j]);
        closebtn.setAttribute("class", "btn btn-danger");
        closebtn.setAttribute("style", "float: right; margin-top: -35px; margin-right: -40px;");
        closebtn.addEventListener("click", function (event) {
          const obj1 = this.id.split("-")[1];
          const obj2 = this.id.split("-")[2];
          delete options.paymentMethodDetails[obj1][obj2];
          window.editOptions();
        });

        elementWrap.appendChild(elementt);
        elementWrap.appendChild(closebtn);
        fieldWrap.appendChild(label);
        fieldWrap.appendChild(elementWrap);
        pmContainer.appendChild(fieldWrap);

      }
    }
  }

  window.closeEditOptions = function () {
    modal.style.display = "none";
  }

  scrollToTop();

}());

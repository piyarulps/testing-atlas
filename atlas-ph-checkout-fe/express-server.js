process.env.NODE_TLS_REJECT_UNAUTHORIZED = 0;
const express = require("express");
const fs = require("fs");
const request = require("request");
const bodyParser = require("body-parser");
const compression = require("compression");
const cors = require("cors");
const app = express();
const mocks = require("./mock-responses");
const cache = {};
const argv = require('minimist')(process.argv.slice(2));
const config = {
  sightline: {
    port: 4201,
    serverPort: 3006
  },
  vippreferred: {
    port: 4200,
    serverPort: 3003
  },
  domains: {
    "dev": "https://adminportal.dev.mtl.atlas.com",
    "qa": "https://adminportal.qa.mtl.atlas.com",
    "preprod": "https://adminportal.prep.mtl.atlas.com",
    "api.dev": "https://api.dev.atlas.com",
    "api.qa": "https://api.qa.atlas.com",
    "api.preprod": "https://api.preprod.atlas.com",
    "internal.test": "https://adminportal.test.mtl.atlas.com",
    "test": "https://hosted.test.atlas.com",
    "api.test": "https://api.test.atlas.com",
    "prod": "https://hosted.atlas.com"
  }
};
const embeddedApms = ["sightline", "vippreferred"];
const env = argv.env;
const domain = config.domains[env] || config.domains.dev;
const proxy = env ? true : false;
const port = 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({
  extended: true
}));
app.use(compression());
app.use("/checkout/v2", express.static(`${__dirname}/internal/dist/`));

app.use(function (req, res, next) {
  const send = res.send.bind(res);
  res.send = function (data) {
    try {
      data = JSON.stringify(data);
      data = data.replace(/http:\/\/localhost/g, `http://${req.hostname}`);
      data = JSON.parse(data);
    } catch (ex) { }
    setTimeout(() => {
      send(data);
    }, 300);
  };
  next();
});

setTimeout(() => {
  app.use(express.static(__dirname));
});

app.get("/demo-store/index.html", function (req, res) {
  let html = fs.readFileSync('./demo-store/index.html', 'utf8');
  html = html.replace("<%=proxyDomain%>", domain);
  res.send(html);
});

app.get("/", function (req, res) {
  res.redirect("/internal/dist/index.html")
});

app.get("/checkout/v2/index.html", function (req, res) {
  res.redirect(`/internal/dist/index.html${queryObjToQueryString(req.query)}`);
});

app.get("/atlas.checkout.min.js", function (req, res) {
  res.redirect("/dist/atlas.checkout.min.js");
});

app.get("/checkout/api/v1/devicefingerprinting", function (req, res) {
  res.send({
    threatMetrixEnabled: false,
    threatMetrixOrgId: null
  });
});

app.get("/checkout/v2/common/credit-cards.js", function (req, res) {
  const path = require("path");
  res.sendFile(path.resolve("../common/credit-cards.js"));
});

app.get("/checkout/v2/network-check.json", function (req, res) {
  const path = require("path");
  res.sendFile(path.resolve("../common/network-check.json"));
});

app.get("/paymenthub/v1/singleusecustomertokens/:customerId", function (req, res) {
  if (proxy) {
    proxyCustomerInfoRequest(req, res);
    return;
  }
  res.send(mocks.CUSTOMER_INFO);
});

app.post("/paymenthub/v1/paymenthandles", function (req, res) {
  if (proxy) {
    proxyPaymentHandlesRequest(req, res);
    return;
  }
  handleSingleUsePaymentHandlesMock(req, res);
});

app.get("/paymenthub/v1/paymenthandles/:paymentHandleId", function (req, res) {
  if (proxy) {
    proxyGetPaymentStatusRequest(req, res);
    return;
  }
  let handle = clone(mocks.PAYMENT_HANDLES.paysafecash);
  handle.status = "PAYABLE";
  res.send(handle);
});

app.get("/paymenthub/v1/paymentmethods", function (req, res) {
  if (proxy) {
    proxyPaymentMethodsRequest(req, res);
    return;
  }
  res.send(mocks.PAYMENT_METHODS);
});

app.post("/paymenthub/v1/singleusepaymenthandles", function (req, res) {
  if (proxy) {
    proxySingleUsePaymentHandlesRequest(req, res);
    return;
  }
  const body = req.body;
  switch (body.customerOperation) {
    case "DELETE":
      res.send({
        status: "INACTIVE"
      });
      break;
    case "EDIT":
      res.send({
        paymentHandleToken: "sc_newSingleUseToken"
      });
      break;
    default:
      break;
  }
  handleSingleUsePaymentHandlesMock(req, res);
});

app.get("/admin/paymenthub/v1/merchantConfiguration", function (req, res) {
  if (proxy) {
    const authHeaderValue = req.headers.authorization;
    request({
      url: `${domain}/admin/paymenthub/v1/merchantConfiguration`,
      method: "GET",
      headers: {
        Authorization: authHeaderValue
      },
      json: true,
      strictSSL: false
    }, function (err, response, body) {
      assignHeaders(res, response.headers);
      if (err) {
        return res.status(500).send({
          error: err.message
        });
      } else if (response.statusCode !== 200) {
        return res.status(response.statusCode).send(body);
      } else {
        return res.send(body);
      }
    });
  } else {
    res.send({
      salvagePaymentMethods: []
    });
  }
});

app.post("/paymenthub/v1/singleusepaymenthandles/search", function (req, res) {
  if (proxy) {
    const authHeaderValue = req.headers.authorization;
    request({
      url: `${domain}/paymenthub/v1/singleusepaymenthandles/search`,
      method: "POST",
      headers: {
        Authorization: authHeaderValue
      },
      body: req.body,
      json: true,
      strictSSL: false
    }, function (err, response, body) {
      assignHeaders(res, response.headers);
      if (err) {
        return res.status(500).send({
          error: err.message
        });
      } else if (response.statusCode !== 200) {
        return res.status(response.statusCode).send(body);
      } else {
        return res.send(body);
      }
    });
  } else {
    let handle = clone(mocks.PAYMENT_HANDLES.paysafecash);
    handle.status = "PAYABLE";
    res.send(handle);
  }
});

app.post("/checkout/v2/log", function (req, res) {
  res.writeHead(200);
  res.end();
});

app.get("/checkout/v2/binlookup/:bin", function (req, res) {
  if (proxy) {
    const authHeaderValue = req.headers.authorization;
    request({
      url: `${domain}/checkout/v2/binlookup/${req.params.bin}?mccCode=${req.query.mccCode}`,
      method: "GET",
      headers: {
        Authorization: authHeaderValue
      },
      json: true,
      strictSSL: false
    }, function (err, response, body) {
      assignHeaders(res, response.headers);
      if (err) {
        return res.status(500).send({
          error: err.message
        });
      } else if (response.statusCode !== 200) {
        return res.status(response.statusCode).send(body);
      } else {
        return res.send(body);
      }
    });
  } else {
    res.send(mocks.BIN_LOOKUP);
  }
});

app.get("/paymenthub/v1/customers", function (req, res) {
  if (proxy) {
    const authHeaderValue = req.headers.authorization;
    request({
      url: `${domain}/paymenthub/v1/customers?merchantCustomerId=${req.query.merchantCustomerId}`,
      method: "GET",
      headers: {
        Authorization: authHeaderValue
      },
      json: true,
      strictSSL: false
    }, function (err, response, body) {
      assignHeaders(res, response.headers);
      if (err) {
        return res.status(500).send({
          error: err.message
        });
      } else if (response.statusCode !== 200) {
        return res.status(response.statusCode).send(body);
      } else {
        return res.send(body);
      }
    });
  } else {
    res.send(mocks.QUERY_CUSTOMER_PROFILE);
  }
});

app.get("/paymenthub/v1/customers/:customerId/singleusecustomertokens", function (req, res) {
  if (proxy) {
    const authHeaderValue = req.headers.authorization;
    const url = `${domain}/paymenthub/v1/customers/${req.params.customerId}/singleusecustomertokens`;
    request({
      url,
      method: "GET",
      headers: {
        Authorization: authHeaderValue
      },
      json: true,
      strictSSL: false
    }, function (err, response, body) {
      assignHeaders(res, response.headers);
      if (err) {
        return res.status(500).send({
          error: err.message
        });
      } else if (response.statusCode !== 200) {
        return res.status(response.statusCode).send(body);
      }
      res.send(body);
    });
  } else {
    res.send(mocks.CREATE_SINGLE_USE_CUSTOMER_TOKEN);
  }
});

app.get("/paymenthub/v1/merchantconfigurations", function (req, res) {
  if (proxy) {
    const authHeaderValue = req.headers.authorization;
    const url = `${domain}${req.url}`;
    request({
      url,
      method: "GET",
      headers: {
        Authorization: authHeaderValue
      },
      json: true,
      strictSSL: false
    }, function (err, response, body) {
      if (err) {
        return res.status(500).send({
          error: err.message
        });
      } else if (response.statusCode !== 200) {
        return res.status(response.statusCode).send(body);
      }
      res.send(body);
    });
  } else {
    res.send(mocks.MERCHANT_CONFIGURATIONS);
  }
});

app.post("/paymenthub/v1/singleusecustomertokens/search", function (req, res) {
  if (proxy) {
    const authHeaderValue = req.headers.authorization;
    const url = `${domain}/paymenthub/v1/singleusecustomertokens/search`;
    request({
      url,
      method: "POST",
      body: req.body,
      headers: {
        Authorization: authHeaderValue
      },
      json: true,
      strictSSL: false
    }, function (err, response, body) {
      if (err) {
        return res.status(500).send({
          error: err.message
        });
      } else if (response.statusCode !== 200) {
        return res.status(response.statusCode).send(body);
      }
      res.send(body);
    });
  } else {
    res.send(mocks.CUSTOMER_INFO);
  }
});

app.post("/paymenthub/v1/customers/:token/singleusecustomertokens", function (req, res) {
  const authHeaderValue = req.headers.authorization;
  const url = `${domain}/paymenthub/v1/customers/${req.params.token}/singleusecustomertokens`;
  request({
    url,
    method: "POST",
    body: {
      paymentTypes: ["CARD", "VIPPREFERRED", "SIGHTLINECARD", "ACH"]
    },
    headers: {
      Authorization: authHeaderValue
    },
    json: true,
    strictSSL: false
  }, function (err, response, body) {
    assignHeaders(res, (response || {}).headers);
    if (err) {
      return res.status(500).send({
        error: err.message
      });
    } else if (response.statusCode !== 200) {
      return res.status(response.statusCode).send(body);
    }
    res.send(body);
  });
});

app.post("/paymenthub/v1/customers", function (req, res) {
  const body = req.body;
  const authHeaderValue = req.headers.authorization;
  request({
    url: `${domain}/paymenthub/v1/customers`,
    method: "POST",
    body,
    headers: {
      Authorization: authHeaderValue
    },
    json: true,
    strictSSL: false
  }, function (err, response, body) {
    assignHeaders(res, response.headers);
    if (err) {
      return res.status(500).send({
        error: err.message
      });
    } else if (response.statusCode !== 200) {
      return res.status(response.statusCode).send(body);
    }
    res.send(body);
  });
});

app.post("/paymenthub/v1/payments", function (req, res) {
  if (proxy) {
    const authHeaderValue = req.headers.authorization;
    const url = `${domain}/paymenthub/v1/payments`;
    request({
      url,
      method: "POST",
      body: req.body,
      json: true,
      headers: {
        Authorization: authHeaderValue,
        'Live-Mode': req.headers['live-mode'],
        'Simulator': req.headers.simulator
      },
      strictSSL: false
    }, function (err, response, body) {
      assignHeaders(res, response.headers);
      if (err) {
        return res.status(500).send({
          error: err.message
        });
      } else if (response.statusCode !== 200) {
        return res.status(response.statusCode).send(body);
      }
      res.send(body);
    });
  } else {
    res.send(mocks.PAYMENT);
  }
});

app.post("/paymenthub/v1/originalcredits", function (req, res) {
  if (proxy) {
    const authHeaderValue = req.headers.authorization;
    const url = `${domain}/paymenthub/v1/originalcredits`;
    request({
      url,
      method: "POST",
      body: req.body,
      json: true,
      headers: {
        Authorization: authHeaderValue,
        'Live-Mode': req.headers['live-mode'],
        'Simulator': req.headers.simulator
      },
      strictSSL: false
    }, function (err, response, body) {
      assignHeaders(res, response.headers);
      if (err) {
        return res.status(500).send({
          error: err.message
        });
      } else if (response.statusCode !== 200) {
        return res.status(response.statusCode).send(body);
      }
      res.send(body);
    });
  } else {
    res.send(mocks.ORIGINAL_CREDIT);
  }
});

app.post("/paymenthub/v1/standalonecredits", function (req, res) {
  if (proxy) {
    const authHeaderValue = req.headers.authorization;
    const url = `${domain}/paymenthub/v1/standalonecredits`;
    request({
      url,
      method: "POST",
      body: req.body,
      json: true,
      headers: {
        Authorization: authHeaderValue,
        'Live-Mode': req.headers['live-mode'],
        'Simulator': req.headers.simulator
      },
      strictSSL: false
    }, function (err, response, body) {
      assignHeaders(res, response.headers);
      if (err) {
        return res.status(500).send({
          error: err.message
        });
      } else if (response.statusCode !== 200) {
        return res.status(response.statusCode).send(body);
      }
      res.send(body);
    });
  } else {
    res.send(mocks.ORIGINAL_CREDIT);
  }
});

/* Start of Sample Amp Authentication api's */

app.post("/apmservice/authenticate", function (req, res) {
  const sessionId = req.body.sessionId;
  const action = req.body.action === "success" ? "on_completed" : "on_failed";
  const paymentHandle = cache[sessionId];
  const redirectionUrl = paymentHandle.returnLinks.filter(v => v.rel === action)[0].href;
  res.redirect(redirectionUrl);
});

app.get("/apmservice/authenticate/:paymentHandleId", function (req, res) {
  let html = cache[req.params.paymentHandleId];
  if (typeof html === "string") {
    res.send(html);
  } else {
    html = mocks.APM_AUTHENTICATION_PAGE.replace("$sessionId$", req.params.paymentHandleId);
    res.send(html);
  }
});

app.post("/checkout/v2/three-d-secure/results", function (req, res) {
  res.sendFile(`${__dirname}/dist/pages/redirect-success.html`);
});

/* End of Sample Amp Authentication api's */

/* Start of dummy server api's */

app.post("/api/v1/users", function (req, res) {
  const body = req.body;
  const userName = body.user_name;
  const password = body.password;
  if (userName.replace("user", "") === password.replace("password", "")) {
    return res.status(200).send({
      _id: userName,
      user_name: userName
    });
  }
  res.status(401).send({
    error: "Invalid credentials, these should of format user---, password---"
  });
});

app.get("/api/v1/users/:userId/customer", function (req, res) {
  const env = req.query.env || "qa";
  const authHeaderValue = req.headers.authorization;
  request({
    url: `${domain}/paymenthub/v1/customers?merchantCustomerId=${req.params.userId}`,
    method: "GET",
    headers: {
      Authorization: authHeaderValue
    },
    json: true,
    strictSSL: false
  }, function (err, response, body) {
    assignHeaders(res, response.headers);
    if (err) {
      return res.status(500).send({
        error: err.message
      });
    } else if (response.statusCode !== 200) {
      return res.status(response.statusCode).send(body);
    }
    const url = `${domain}/paymenthub/v1/customers/${body.id}/singleusecustomertokens`;
    request({
      url,
      method: "POST",
      body: {
        paymentTypes: ["CARD"]
      },
      headers: {
        Authorization: authHeaderValue
      },
      json: true,
      strictSSL: false
    }, function (err, response, body) {
      assignHeaders(res, response.headers);
      if (err) {
        return res.status(500).send({
          error: err.message
        });
      } else if (response.statusCode !== 200) {
        return res.status(response.statusCode).send(body);
      }
      res.send({
        id: body.paymentToken
      });
    });
  });
});

app.post("/api/v1/users/:userId/customers", function (req, res) {
  let body = req.body;
  const env = req.query.env || "qa";
  const authHeaderValue = req.headers.authorization;
  body = {
    paymentHandleTokenFrom: body.paymentHandleTokenFrom,
    merchantCustomerId: req.params.userId
  };
  request({
    url: `${domain}/paymenthub/v1/customers`,
    method: "POST",
    body,
    headers: {
      Authorization: authHeaderValue
    },
    json: true,
    strictSSL: false
  }, function (err, response, body) {
    assignHeaders(res, response.headers);
    if (err) {
      return res.status(500).send({
        error: err.message
      });
    } else if (response.statusCode !== 200) {
      return res.status(response.statusCode).send(body);
    }
    res.status(201).send({
      message: "Customer created successfully"
    });
  });
});

app.get("/checkout/v2/whitelabel/v1/whitelabelconfigs", function (req, res) {
  const authHeaderValue = req.headers.authorization;
  if (!proxy) {
    const data = require("./mock-responses").WHITE_LABEL_CONFIG;
    return res.send(data);
  }
  request({
    url: `${domain}/checkout/v2/whitelabel/v1/whitelabelconfigs`,
    method: 'GET',
    headers: {
      Authorization: authHeaderValue
    },
    strictSSL: false
  }, function (err, response, body) {
    assignHeaders(res, response.headers);
    if (err) {
      return res.status(500).send({
        error: err.message
      });
    } else {
      return res.status(response.statusCode).send(body);
    }
  });
});

/* End of dummy server api's */

function queryObjToQueryString(query) {
  const params = [];
  Object.keys(query).forEach(key => {
    params.push(`${key}=${query[key]}`);
  });
  return params.length ? `?${params.join("&")}` : "";
}

function uniqueId() {
  return `${Math.random() * Math.random() * Math.random()}`.replace(".", "");
}

function handleCardPaymentHandleCreations(req, res) {
  if (req.body.transactionType === "ORIGINAL_CREDIT") {
    res.send(mocks.PAYMENT_HANDLES.credit);
  } else if (req.body.transactionType === "PAYMENT") {
    const paymentHandle = mocks.PAYMENT_HANDLES[req.body.card.cardNum] || mocks.PAYMENT_HANDLES.default;
    res.send(paymentHandle);
  } else {
    res.status(500).send({});
  }
}

function handlePaysafeCardPaymentHandleCreations(req, res) {
  const paymentHandle = mocks.PAYMENT_HANDLES.paysafecard;
  paymentHandle.paymentMethod = "PAYSAFE_CARD";
  paymentHandle.id = `ph_${uniqueId()}`;
  paymentHandle.returnLinks = [...(req.body.returnLinks || [])];
  cache[paymentHandle.id] = paymentHandle;
  request.post("https://private-b66c2a-atlas.apiary-proxy.com/v1/payments", {
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Basic cHNjX1U5TDMtbzBpM3p4NU92M09uY0tzSjNzOWZndzVTTk0="
    },
    body: {
      "type": "PAYSAFECARD",
      "amount": 2.00,
      "currency": "USD",
      "redirect": {
        "success_url": "http://localhost:3000/internal/dist/pages/redirect-success.html",
        "failure_url": "http://localhost:3000/internal/dist/pages/redirect-error.html"
      },
      "notification_url": "https://notification.com/{payment_id}",
      "customer": {
        "id": "merchantclientid5HzDvoZSodKDJ7X7VQKrtestAutomation",
        "min_age": "18",
        "kyc_level": "SIMPLE",
        "country_restriction": "US"
      },
      "submerchant_id": "1",
      "shop_id": "shop1",
      "expiration_time_minutes": "4320"
    },
    json: true
  }, function (err, response) {
    assignHeaders(res, response.headers);
    if (err) {
      res.status(500).send(err);
      return;
    }
    paymentHandle.links.push({
      rel: "redirect_payment",
      href: response.body.redirect.auth_url,
      method: "GET"
    });
    res.send(paymentHandle)
  });
}

function handlePaysafeCashPaymentHandleCreations(req, res) {
  const paymentHandle = mocks.PAYMENT_HANDLES.paysafecash;
  paymentHandle.paymentMethod = "PAYSAFECASH";
  paymentHandle.id = `ph_${uniqueId()}`;
  paymentHandle.returnLinks = [...(req.body.returnLinks || [])];
  cache[paymentHandle.id] = paymentHandle;
  request.post("https://private-b66c2a-atlascash.apiary-proxy.com/v1/payments", {
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Basic cHNjX1U5TDMtbzBpM3p4NU92M09uY0tzSjNzOWZndzVTTk0="
    },
    body: {
      "type": "PAYSAFECARD",
      "amount": 2.00,
      "currency": "EUR",
      "redirect": {
        "success_url": "http://localhost:3000/internal/dist/pages/redirect-success.html",
        "failure_url": "http://localhost:3000/internal/dist/pages/redirect-error.html"
      },
      "notification_url": "https://notification.com/{payment_id}",
      "customer": {
        "id": "merchantclientid5HzDvoZSodKDJ7X7VQKrtestAutomation",
        "min_age": "18",
        "kyc_level": "SIMPLE",
        "country_restriction": "UK"
      },
      "submerchant_id": "1",
      "shop_id": "shop1",
      "expiration_time_minutes": "4320"
    },
    json: true
  }, function (err, response) {
    assignHeaders(res, response.headers);
    if (err) {
      res.status(500).send(err);
      return;
    }
    paymentHandle.links.push({
      rel: "redirect_payment",
      href: response.body.redirect.auth_url,
      method: "GET"
    });
    res.send(paymentHandle)
  });
}

function handleInstantAchPaymentHandleCreations(req, res) {
  const paymentHandle = mocks.PAYMENT_HANDLES.default;
  paymentHandle.paymentMethod = "INSTANTACH";
  paymentHandle.id = `ph_${uniqueId()}`;
  paymentHandle.returnLinks = [...(req.body.returnLinks || [])];
  request({
    url: `http://mtl-${env}-app-02.${env}.oneplatform.io:8116`,
    method: "POST",
    form: {
      pay_to_email: "merchantAccount@atlas.com",
      amount: req.body.amount,
      currency: req.body.currencyCode,
      transaction_id: uniqueId(),
      prepare_only: "1",
      return_url: req.body.returnLinks.filter(v => v.rel === "on_completed")[0].href,
      cancel_url: req.body.returnLinks.filter(v => v.rel === "on_failed")[0].href
    }
  }, function (err, response, body) {
    assignHeaders(res, response.headers);
    if (err) {
      res.status(500).send(err);
      return;
    }
    paymentHandle.returnLinks.push({
      rel: "payment_redirect",
      href: `https://api.${env}.atlas.com/alternatepayments/redirect/skrill/payments/?sid=${body}`,
      method: "GET"
    });
    res.send(paymentHandle)
  });
}

function handleSkrillPaymentHandleCreations(req, res) {
  const paymentHandle = mocks.PAYMENT_HANDLES.default;
  paymentHandle.paymentMethod = "SKRILL";
  paymentHandle.id = `ph_${uniqueId()}`;
  paymentHandle.returnLinks = [...(req.body.returnLinks || [])];
  request({
    url: `http://mtl-${env}-app-02.${env}.oneplatform.io:8116`,
    method: "POST",
    form: {
      pay_to_email: "merchantAccount@neteller.com",
      amount: req.body.amount,
      currency: req.body.currencyCode,
      transaction_id: uniqueId(),
      prepare_only: "1",
      return_url: req.body.returnLinks.filter(v => v.rel === "on_completed")[0].href,
      cancel_url: req.body.returnLinks.filter(v => v.rel === "on_failed")[0].href
    }
  }, function (err, response, body) {
    assignHeaders(res, response.headers);
    if (err) {
      res.status(500).send(err);
      return;
    }
    paymentHandle.returnLinks.push({
      rel: "payment_redirect",
      href: `https://api.${env}.atlas.com/alternatepayments/redirect/skrill/payments/?sid=${body}`,
      method: "GET"
    });
    res.send(paymentHandle)
  });
}

function handleNetellerPaymentHandleCreations(req, res) {
  const paymentHandle = mocks.PAYMENT_HANDLES.default;
  paymentHandle.paymentMethod = "Netteller";
  paymentHandle.id = `ph_${uniqueId()}`;
  paymentHandle.returnLinks = [...(req.body.returnLinks || [])];
  request({
    url: `http://mtl-${env}-app-02.${env}.oneplatform.io:8116`,
    method: "POST",
    form: {
      pay_to_email: "merchantAccount@neteller.com",
      amount: req.body.amount,
      currency: req.body.currencyCode,
      transaction_id: uniqueId(),
      prepare_only: "1",
      return_url: req.body.returnLinks.filter(v => v.rel === "on_completed")[0].href,
      cancel_url: req.body.returnLinks.filter(v => v.rel === "on_failed")[0].href
    }
  }, function (err, response, body) {
    assignHeaders(res, response.headers);
    if (err) {
      res.status(500).send(err);
      return;
    }
    paymentHandle.returnLinks.push({
      rel: "payment_redirect",
      href: `https://api.${env}.atlas.com/alternatepayments/redirect/neteller/payments/?sid=${body}`,
      method: "GET"
    });
    res.send(paymentHandle)
  });
}

function handleSightlinePaymentHandleCreations(req, res) {
  res.send(mocks.PAYMENT_HANDLES.sightline);
}

function handleVipPreferredPaymentHandleCreations(req, res) {
  res.send(mocks.PAYMENT_HANDLES.vippreferred);
}

function proxyPaymentHandlesRequest(req, res) {
  const authHeaderValue = req.headers.authorization;
  request({
    url: `${domain}/paymenthub/v1/paymenthandles`,
    method: "POST",
    body: req.body,
    json: true,
    headers: {
      Authorization: authHeaderValue
    },
    strictSSL: false
  }, function (err, response, body) {
    assignHeaders(res, response.headers);
    if (err) {
      return res.status(500).send({
        error: err.message
      });
    } else if (response.statusCode !== 200) {
      return res.status(response.statusCode).send(body);
    }
    res.send(typeof body === "string" ? JSON.parse(body) : body);
  });
}

function proxyPaymentMethodsRequest(req, res) {
  const authHeaderValue = req.headers.authorization;
  request({
    url: `${domain}/paymenthub/v1/paymentmethods?currencyCode=${req.query.currencyCode}`,
    method: "GET",
    headers: {
      Authorization: authHeaderValue
    },
    strictSSL: false
  }, function (err, response, body) {
    assignHeaders(res, response.headers);
    if (err) {
      return res.status(500).send({
        error: err.message
      });
    } else if (response.statusCode !== 200) {
      return res.status(response.statusCode).send(body);
    }
    res.send(typeof body === "string" ? JSON.parse(body) : body);
  });
}

function proxyGetPaymentStatusRequest(req, res) {
  const authHeaderValue = req.headers.authorization;
  request({
    url: `${domain}/paymenthub/v1/paymenthandles/${req.params.paymentHandleId}`,
    method: "GET",
    headers: {
      Authorization: authHeaderValue
    },
    strictSSL: false
  }, function (err, response, body) {
    if (err) {
      assignHeaders(res, response.headers);
      return res.status(500).send({
        error: err.message
      });
    } else if (response.statusCode !== 200) {
      return res.status(response.statusCode).send(body);
    }
    res.send(typeof body === "string" ? JSON.parse(body) : body);
  });
}

function proxySingleUsePaymentHandlesRequest(req, res) {
  const authHeaderValue = req.headers.authorization;
  const paymentMethod = req.body.paymentType.toLowerCase();
  if (req.body.returnLinks) {
    req.body.returnLinks.forEach(returnLink => {
      if (returnLink.href.indexOf('redirect-close') >= 0) {
        returnLink.href = `https://tinyurl.com/yxygs7af`;
      } else if (returnLink.href.indexOf('success')) {
        returnLink.href = `https://tinyurl.com/y5avsntr`;
      } else {
        returnLink.href = `https://tinyurl.com/y5mlcdfy`;
      }
    });
  }
  request({
    url: `${domain}/paymenthub/v1/singleusepaymenthandles`,
    method: "POST",
    body: req.body,
    json: true,
    headers: {
      Authorization: authHeaderValue,
      'Live-Mode': req.headers['live-mode'],
      'Simulator': req.headers.simulator
    },
    strictSSL: false
  }, function (err, response, body) {
    body = typeof body === "string" ? JSON.parse(body) : body;
    assignHeaders(res, response.headers);
    if (err) {
      return res.status(500).send({
        error: err.message
      });
    } else if (response.statusCode > 299) {
      return res.status(response.statusCode).send(body);
    } else {
      if (embeddedApms.indexOf(paymentMethod) > -1) {
        const link = body.links.find(v => v.rel === 'redirect_payment');
        const port = config[paymentMethod].serverPort;
        const jar = request.jar()
        request({
          url: link.href,
          jar: jar
        }, (err, response, data) => {
          const cookie = jar.getCookieString(response.request.href);
          if (err) {
            return res.status(500).send({
              error: err.message
            });
          }
          link.href = response.request.href;
          link.href = `http://${req.hostname}:${port}/redirect?${link.href.split('?')[1]}&${cookie}`;
          res.status(response.statusCode).send(body);
        });
      } else {
        res.status(response.statusCode).send(body);
      }
    }
  });
}

function proxyCustomerInfoRequest(req, res) {
  const authHeaderValue = req.headers.authorization;
  request({
    url: `${domain}/paymenthub/singleusecustomertokens/${req.params.customerId}`,
    method: "GET",
    json: true,
    headers: {
      Authorization: authHeaderValue
    },
    strictSSL: false
  }, function (err, response, body) {
    assignHeaders(res, response.headers);
    if (err) {
      return res.status(500).send({
        error: err.message
      });
    } else if (response.statusCode !== 200) {
      return res.status(response.statusCode).send(body);
    }
    res.send(typeof body === "string" ? JSON.parse(body) : body);
  });
}

function handleSingleUsePaymentHandlesMock(req, res) {
  switch (req.body.paymentType) {
    case "CARD":
      handleCardPaymentHandleCreations(req, res);
      break;
    case "PAYSAFECASH":
      handlePaysafeCashPaymentHandleCreations(req, res);
      break;
    case "PAYSAFECARD":
      handlePaysafeCardPaymentHandleCreations(req, res);
      break;
    case "SKRILL":
      handleSkrillPaymentHandleCreations(req, res);
      break;
    case "INSTANTACH":
      handleInstantAchPaymentHandleCreations(req, res);
      break;
    case "NETELLER":
      handleNetellerPaymentHandleCreations(req, res);
      break;
    case "SIGHTLINE":
      handleSightlinePaymentHandleCreations(req, res);
      break;
    case "VIPPREFERRED":
      handleVipPreferredPaymentHandleCreations(req, res);
      break;
    default:
      res.status(500).send({
        error: "Mock server doesn't support this payment type"
      });
  }
}

function startServer() {
  app.listen(port, function () {
    console.log("Example app listening on port: " + port + "!");
  });
}

function clone(val) {
  return JSON.parse(JSON.stringify(val));
}

function assignHeaders(res, headers) {
  Object.keys(headers).forEach(headerName => {
    res.setHeader(headerName, headers[headerName]);
  });
}

startServer();

const PAYMENT_METHODS = {
  "paymentMethods": [{
      "paymentMethod": "CARD",
      "currencyCode": "USD",
      "currency": "USD",
      "accountId": 1002471072,
      "mcc": 1234
    },
    {
      "paymentMethod": "PAYSAFECARD",
      "currencyCode": "USD",
      "currency": "USD",
      "accountId": 1002471112
    },
    {
      "paymentMethod": "PAYSAFECASH",
      "currencyCode": "USD",
      "currency": "USD",
      "accountId": 1009351111
    },
    {
      "paymentMethod": "SIGHTLINE",
      "currencyCode": "USD",
      "currency": "USD",
      "accountId": 1009351111
    },
    {
      "paymentMethod": "VIPPREFERRED",
      "currencyCode": "USD",
      "currency": "USD",
      "accountId": 1009351111
    }
  ]
};

const PAYMENT = {
  "id": "9babe14f-fd57-454e-a020-b7a1b0598e7e",
  "paymentType": "CARD",
  "paymentHandleToken": "SCsJyOoBCq3g00Sc",
  "merchantRefNum": "1552565564926",
  "currencyCode": "USD",
  "settleWithAuth": false,
  "txnTime": "2019-03-14T12:13:26.000+0000",
  "status": "COMPLETED",
  "amount": 100,
  "customerIp": "172.0.0.1",
  "description": "Casino game purchase",
  "availableToSettle": 100,
  "gatewayResponse": {
    "authCode": "184679",
    "avsResponse": "MATCH",
    "cvvVerification": "MATCH"
  },
  "billingDetails": {
    "nickName": "John Dee",
    "street": "20735 Stevens Creek Blvd",
    "street2": "Montessori",
    "city": "Cupertino",
    "country": "US",
    "state": "CA",
    "zip": "95014"
  },
  "card": {
    "cardExpiry": {
      "month": "1",
      "year": "2021"
    },
    "holderName": "ABCD",
    "cardType": "VI",
    "cardBin": "403711",
    "lastDigits": "0000"
  }
};

const ORIGINAL_CREDIT = {
  "id": "9b96d278-ecb6-45c7-8786-91e279141ed2",
  "merchantRefNum": "1552565634198",
  "currencyCode": "USD",
  "txnTime": "2019-03-14T12:14:30.000+0000",
  "status": "PENDING",
  "amount": 10000,
  "customerIp": "172.0.0.1",
  "description": "winning payment from iGaming Website"
};

const CUSTOMER_INFO = {
  "id": "8ba9106c-6993-4ba6-a472-e8f782aca357",
  "paymentTypes": ["CARD", "ACH"],
  "timeToLiveSeconds": 899,
  "status": "ACTIVE",
  "merchantCustomerId": "mycustomer1",
  "locale": "en_US",
  "firstName": "John",
  "lastName": "Smith",
  "email": "john.smith@somedomain.com",
  "phone": "713-444-5555",
  "singleUseCustomerToken": "SPiCW1edxeBbV9qY",
  "addresses": [{
    "id": "6a275b7c-6f11-4ed1-ae77-21071724574a",
    "status": "ACTIVE",
    "nickName": "Home",
    "street": "100 Queen",
    "street2": "Unit 201",
    "city": "Toronto",
    "zip": "12345",
    "country": "US",
    "state": "CA",
    "recipientName": "Jane Smith",
    "phone": "647-788-3901"
  }, {
    "id": "6a275b7c-6f11-4ed1-ae77-210717245000",
    "status": "ACTIVE",
    "nickName": "Home",
    "street": "10 DownTown",
    "street2": "Sector 12",
    "city": "Seattle",
    "zip": "98118",
    "country": "US",
    "state": "CA",
    "recipientName": "Jane Smith",
    "phone": "647-788-3901"
  }, {
    "id": "6a275b7c-6f11-4ed1-0077-21071724574a",
    "status": "ACTIVE",
    "nickName": "Home",
    "street": "100 Suburb",
    "street2": "Unit 006",
    "city": "Boston",
    "zip": "M01 012",
    "country": "US",
    "state": "CA",
    "recipientName": "Jane Smith",
    "phone": "647-788-3901"
  }, {
    "id": "6a275b7c-6f11-0001-ae77-21071724574a",
    "status": "ACTIVE",
    "nickName": "Home",
    "street": "100 Queen",
    "street2": "Unit 201",
    "city": "Silicon Valley",
    "zip": "12345",
    "country": "US",
    "state": "CA",
    "recipientName": "Jane Smith",
    "phone": "647-788-3901"
  }, {
    "id": "6a275b7c-6f11-1001-ae77-21071724574a",
    "status": "ACTIVE",
    "nickName": "Home",
    "street": "100 Queen",
    "street2": "Unit 201",
    "city": "Chicago",
    "zip": "12345",
    "country": "US",
    "state": "CA",
    "recipientName": "Jane Smith",
    "phone": "647-788-3901"
  }, {
    "id": "6a275b7c-6f11-5001-ae77-21071724574a",
    "status": "ACTIVE",
    "nickName": "Home",
    "street": "100 Queen",
    "street2": "Unit 201",
    "city": "Dallas",
    "zip": "12345",
    "country": "US",
    "state": "CA",
    "recipientName": "Jane Smith",
    "phone": "647-788-3901"
  }],
  "paymentHandles": [{
    "id": "52c54707-a536-4c3d-b2e9-ebdba8c1bd3e",
    "timeToLiveSeconds": 899,
    "usage": "LOOKUP",
    "paymentType": "CARD",
    "paymentHandleToken": "ph-token-222",
    "card": {
      "lastDigits": "1211",
      "cardExpiry": {
        "month": "12",
        "year": "2020"
      },
      "holderName": "Jane Smith"
    },
    "billingDetailsId": "6a275b7c-6f11-4ed1-ae77-21071724574a"
  }, {
    "id": "52c54707-a536-4c3d-b2e9-ebdba8c1bd3e",
    "timeToLiveSeconds": 899,
    "usage": "LOOKUP",
    "paymentType": "CARD",
    "paymentHandleToken": "ph-token-222",
    "card": {
      "lastDigits": "4031",
      "cardExpiry": {
        "month": "12",
        "year": "2020"
      },
      "holderName": "Jane Smith"
    },
    "billingDetailsId": "6a275b7c-6f11-4ed1-ae77-210717245000"
  }, {
    "id": "52c54707-a536-4c3d-b2e9-ebdba8c1bd3e",
    "timeToLiveSeconds": 899,
    "usage": "LOOKUP",
    "paymentType": "CARD",
    "paymentHandleToken": "ph-token-222",
    "card": {
      "lastDigits": "3269",
      "cardExpiry": {
        "month": "12",
        "year": "2020"
      },
      "holderName": "Jane Smith"
    },
    "billingDetailsId": "6a275b7c-6f11-4ed1-0077-21071724574a"
  }, {
    "id": "52c54707-a536-4c3d-b2e9-ebdba8c1bd3e",
    "timeToLiveSeconds": 899,
    "usage": "LOOKUP",
    "paymentType": "CARD",
    "paymentHandleToken": "ph-token-222",
    "card": {
      "lastDigits": "7643",
      "cardExpiry": {
        "month": "12",
        "year": "2020"
      },
      "holderName": "Jane Smith"
    },
    "billingDetailsId": "6a275b7c-6f11-0001-ae77-21071724574a"
  }, {
    "id": "52c54707-a536-4c3d-b2e9-ebdba8c1bd3e",
    "timeToLiveSeconds": 899,
    "usage": "LOOKUP",
    "paymentType": "CARD",
    "paymentHandleToken": "ph-token-222",
    "card": {
      "lastDigits": "8632",
      "cardExpiry": {
        "month": "12",
        "year": "2020"
      },
      "holderName": "Jane Smith"
    },
    "billingDetailsId": "6a275b7c-6f11-1001-ae77-21071724574a"
  }, {
    "id": "52c54707-a536-4c3d-b2e9-ebdba8c1bd3e",
    "timeToLiveSeconds": 899,
    "usage": "LOOKUP",
    "paymentType": "CARD",
    "paymentHandleToken": "ph-token-222",
    "card": {
      "lastDigits": "1111",
      "cardExpiry": {
        "month": "12",
        "year": "2020"
      },
      "holderName": "Jane Smith"
    },
    "billingDetailsId": "6a275b7c-6f11-5001-ae77-21071724574a"
  }]
};

const PAYMENT_HANDLES = {
  "4107857757053670": {
    "id": "ph_TGFVRedfghy875redfghnED",
    "amount": "100",
    "currency": "CAD",
    "customerIp": "172.0.0.1",
    "action": "REDIRECT",
    "status": "INITIATED",
    "timeToLiveSeconds": "899",
    "transactionType": "PAYMENT",
    "paymentHandleToken": "xfddsfshkhkhwqeq324",
    "customer": {
      "firstName": "John",
      "lastName": "Smith",
      "dateOfBirth": {
        "year": 1981,
        "month": 10,
        "day": 24
      },
      "email": "john.smith@email.com"
    },
    "billingAddress": {
      "nickName": "Home",
      "street": "100 Queen",
      "street2": "Unit 200",
      "city": "Toronto",
      "zip": "12345",
      "country": "US",
      "state": "CA"
    },
    "paymentType": "CARD",
    "savePaymentInstrument": "false",
    "type": "SINGLE_USE",
    "card": {
      "holderName": "John Smith",
      "last4Digits": "3670",
      "cardExpiry": {
        "month": "12",
        "year": "2018"
      }
    },
    "links": [{
      "rel": "payment_redirect",
      "href": "https://pay.qa.netbanx.com/emulator/test_acs"
    }]
  },
  "paysafecash": {
    "id": "519d1395-03c4-49be-b2c8-a33433982a71",
    "paymentType": "PAYSAFECASH",
    "paymentHandleToken": "PHgcjSIc9ahmiPPA",
    "merchantRefNum": "ref5",
    "currencyCode": "USD",
    "status": "INITIATED",
    "dupCheck": true,
    "liveMode": true,
    "usage": "SINGLE_USE",
    "action": "REDIRECT",
    "executionMode": "ASYNCHRONOUS",
    "amount": 500,
    "merchantDescriptor": {
      "dynamicDescriptor": "OnlineStore",
      "phone": "12345678"
    },
    "billingDetails": {
      "street2": "Unit 201",
      "zip": "12345",
      "country": "US",
      "state": "CA"
    },
    "customerIp": "172.0.0.1",
    "timeToLiveSeconds": 345599,
    "gatewayResponse": {
      "id": "298a9f67-a14d-48e7-bb5b-db7a68b364da",
      "processor": "PAYSAFECARD"
    },
    "paysafecash": {
      "consumerId": "123456"
    },
    "returnLinks": [{
        "rel": "on_completed",
        "href": "https://usgaminggamblig.com/payment/return/success"
      },
      {
        "rel": "default",
        "href": "https://usgambling.com"
      },
      {
        "rel": "on_cancelled",
        "href": "https://usgaminggamblig.com/payment/return/success"
      },
      {
        "rel": "on_processing",
        "href": "https://usgaminggamblig.com/payment/return/success"
      },
      {
        "rel": "on_error",
        "href": "https://usgaminggamblig.com/payment/return/failed"
      },
      {
        "rel": "on_failed",
        "href": "https://usgaminggamblig.com/payment/return/failed"
      }
    ],
    "txnTime": "2019-01-21T13:26:05Z",
    "updatedTime": "2019-01-21T13:26:13Z",
    "statusTime": "2019-01-21T13:26:13Z",
    "links": [{
      "rel": "self",
      "href": "http://localhost:8180/alternatepayments/v1/accounts/1009640070/paymenthandles/519d1395-03c4-49be-b2c8-a33433982a71"
    }]
  },
  "paysafecard": {
    "id": "519d1395-03c4-49be-b2c8-a33433982a71",
    "paymentType": "PAYSAFECARD",
    "paymentHandleToken": "PHgcjSIc9ahmiPPA",
    "merchantRefNum": "ref5",
    "currencyCode": "USD",
    "status": "INITIATED",
    "dupCheck": true,
    "liveMode": true,
    "usage": "SINGLE_USE",
    "action": "REDIRECT",
    "executionMode": "SYNCHRONOUS",
    "amount": 500,
    "merchantDescriptor": {
      "dynamicDescriptor": "OnlineStore",
      "phone": "12345678"
    },
    "billingDetails": {
      "street2": "Unit 201",
      "zip": "12345",
      "country": "US",
      "state": "CA"
    },
    "customerIp": "172.0.0.1",
    "timeToLiveSeconds": 345599,
    "gatewayResponse": {
      "id": "298a9f67-a14d-48e7-bb5b-db7a68b364da",
      "processor": "PAYSAFECARD"
    },
    "paysafecash": {
      "consumerId": "123456"
    },
    "returnLinks": [{
        "rel": "on_completed",
        "href": "https://usgaminggamblig.com/payment/return/success"
      },
      {
        "rel": "default",
        "href": "https://usgambling.com"
      },
      {
        "rel": "on_cancelled",
        "href": "https://usgaminggamblig.com/payment/return/success"
      },
      {
        "rel": "on_processing",
        "href": "https://usgaminggamblig.com/payment/return/success"
      },
      {
        "rel": "on_error",
        "href": "https://usgaminggamblig.com/payment/return/failed"
      },
      {
        "rel": "on_failed",
        "href": "https://usgaminggamblig.com/payment/return/failed"
      }
    ],
    "txnTime": "2019-01-21T13:26:05Z",
    "updatedTime": "2019-01-21T13:26:13Z",
    "statusTime": "2019-01-21T13:26:13Z",
    "links": [{
      "rel": "self",
      "href": "http://localhost:8180/alternatepayments/v1/accounts/1009640070/paymenthandles/519d1395-03c4-49be-b2c8-a33433982a71"
    }]
  },
  "credit": {
    "id": "7add08d3-b7ca-47f9-a9a7-e77816b9dce1",
    "paymentType": "CARD",
    "paymentHandleToken": "SCHU7qRycTPYjKrN",
    "merchantRefNum": "1550067728615",
    "currencyCode": "USD",
    "txnTime": "2019-03-14T11:29:43.000+0000",
    "status": "PAYABLE",
    "amount": 100,
    "action": "NONE",
    "usage": "SINGLE_USE",
    "timeToLiveSeconds": 299,
    "customerOperation": "ADD",
    "transactionType": "ORIGINAL_CREDIT",
    "executionMode": "SYNCHRONOUS",
    "customerIp": "172.0.0.1",
    "billingDetails": {
      "nickName": "John Dee",
      "street": "20735 Stevens Creek Blvd",
      "street2": "Montessori",
      "city": "Cupertino",
      "country": "US",
      "state": "CA",
      "zip": "95014"
    },
    "card": {
      "cardExpiry": {
        "month": "1",
        "year": "2021"
      },
      "holderName": "TEST USER",
      "cardType": "VI",
      "cardBin": "453091",
      "lastDigits": "2345"
    },
    "returnLinks": [{
        "rel": "on_completed",
        "href": "https://api.preprod.atlas.com/checkout/v2/pages/redirect-success.html",
        "method": "GET"
      },
      {
        "rel": "on_failed",
        "href": "https://api.preprod.atlas.com/checkout/v2/pages/redirect-error.html",
        "method": "GET"
      }
    ]
  },
  "credit": {
    "id": "7add08d3-b7ca-47f9-a9a7-e77816b9dce1",
    "paymentType": "CARD",
    "paymentHandleToken": "SCHU7qRycTPYjKrN",
    "merchantRefNum": "1550067728615",
    "currencyCode": "USD",
    "txnTime": "2019-03-14T11:29:43.000+0000",
    "status": "PAYABLE",
    "amount": 100,
    "action": "NONE",
    "usage": "SINGLE_USE",
    "timeToLiveSeconds": 299,
    "customerOperation": "ADD",
    "transactionType": "ORIGINAL_CREDIT",
    "executionMode": "SYNCHRONOUS",
    "customerIp": "172.0.0.1",
    "billingDetails": {
        "nickName": "John Dee",
        "street": "20735 Stevens Creek Blvd",
        "street2": "Montessori",
        "city": "Cupertino",
        "country": "US",
        "state": "CA",
        "zip": "95014"
    },
    "card": {
        "cardExpiry": {
            "month": "1",
            "year": "2021"
        },
        "holderName": "TEST USER",
        "cardType": "VI",
        "cardBin": "453091",
        "lastDigits": "2345"
    },
    "returnLinks": [
        {
            "rel": "on_completed",
            "href": "https://api.preprod.atlas.com/checkout/v2/pages/redirect-success.html",
            "method": "GET"
        },
        {
            "rel": "on_failed",
            "href": "https://api.preprod.atlas.com/checkout/v2/pages/redirect-error.html",
            "method": "GET"
        }
    ]
  },
  "default": {
    "id": "ph_TGFVRedfghy875redfghnED",
    "amount": "100",
    "currency": "CAD",
    "customerIp": "172.0.0.1",
    "action": "NONE",
    "status": "PAYABLE",
    "timeToLiveSeconds": "899",
    "transactionType": "PAYMENT",
    "paymentHandleToken": "xfddsfshkhkhwqeq324",
    "customer": {
      "firstName": "John",
      "lastName": "Smith",
      "dateOfBirth": {
        "year": 1981,
        "month": 10,
        "day": 24
      },
      "email": "john.smith@email.com"
    },
    "billingAddress": {
      "nickName": "Home",
      "street": "100 Queen",
      "street2": "Unit 200",
      "city": "Toronto",
      "zip": "12345",
      "country": "US",
      "state": "CA"
    },
    "paymentType": "CARD",
    "savePaymentInstrument": "false",
    "type": "SINGLE_USE",
    "card": {
      "holderName": "John Smith",
      "last4Digits": "3670",
      "cardExpiry": {
        "month": "12",
        "year": "2018"
      }
    },
    "returnLinks": []
  },
  "sightline": {
    "id": "372b5ee7-6360-4403-b444-164f8f1d2709",
    "amount": 3000,
    "merchantRefNum": "merchantRefNum-124",
    "action": "REDIRECT",
    "currencyCode": "USD",
    "usage": "SINGLE_USE",
    "status": "INITIATED",
    "transactionType": "PAYMENT",
    "paymentType": "SIGHTLINE",
    "executionMode": "SYNCHRONOUS",
    "paymentHandleToken": "SCyGZDlUuZ9zxjyd",
    "billingDetails": {
      "nickName": "Home",
      "street": "100 Queen",
      "street2": "Unit 201",
      "zip": "12345",
      "country": "US",
      "state": "CA"
    },
    "sightline": {
      "consumerId": "1843242032"
    },
    "returnLinks": [{
        "rel": "on_completed",
        "href": "https://usgaminggamblig/payment/return/success",
        "method": "GET"
      },
      {
        "rel": "on_failed",
        "href": "https://usgaminggamblig/payment/return/failed",
        "method": "GET"
      },
    ],
    "links": [{
      "rel": "redirect_payment",
      "href": "http://localhost:4201?sessionId=372b5ee7-6360-4403-b444-164f8f1d2709",
      "method": "GET"
    }],
    "timeToLiveSeconds": 899
  },
  "vippreferred": {
    "id": "372b5ee7-6360-4403-b444-164f8f1d2709",
    "amount": 3000,
    "merchantRefNum": "merchantRefNum-124",
    "action": "REDIRECT",
    "currencyCode": "USD",
    "usage": "SINGLE_USE",
    "status": "INITIATED",
    "transactionType": "PAYMENT",
    "paymentType": "VIPPREFERRED",
    "executionMode": "SYNCHRONOUS",
    "paymentHandleToken": "SCyGZDlUuZ9zxjyd",
    "billingDetails": {
      "nickName": "Home",
      "street": "100 Queen",
      "street2": "Unit 201",
      "city": "Toronto",
      "zip": "12345",
      "country": "US",
      "state": "CA"
    },
    "sightline": {
      "consumerId": "1843242032"
    },
    "returnLinks": [{
        "rel": "on_completed",
        "href": "http://localhost:3000/internal/dist/pages/redirect-success.html",
        "method": "GET"
      },
      {
        "rel": "on_failed",
        "href": "http://localhost:3000/internal/dist/pages/redirect-error.html",
        "method": "GET"
      },
    ],
    "links": [{
      "rel": "redirect_payment",
      "href": "http://localhost:4200?sessionId=372b5ee7-6360-4403-b444-164f8f1d2709",
      "method": "GET"
    }],
    "timeToLiveSeconds": 899
  }
};

const APM_AUTHENTICATION_PAGE = `
  <!doctype html>
  <html lang="en">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no">
      <meta name="description" content="">
      <meta name="author" content="">
      <title>Authentication Page</title>
      <!-- Bootstrap core CSS -->
      <link href="https://getbootstrap.com/docs/4.1/dist/css/bootstrap.min.css" rel="stylesheet">
      <style>
        html,
        body {
          height: 100%;
        }
        body {
          display: -ms-flexbox;
          display: flex;
          -ms-flex-align: center;
          align-items: center;
          padding-top: 40px;
          padding-bottom: 40px;
          background-color: #f5f5f5;
        }
        .form-signin {
          width: 100%;
          max-width: 330px;
          padding: 15px;
          margin: auto;
        }
        .form-signin .checkbox {
          font-weight: 400;
        }
        .form-signin .form-control {
          position: relative;
          box-sizing: border-box;
          height: auto;
          padding: 10px;
          font-size: 16px;
        }
        .form-signin .form-control:focus {
          z-index: 2;
        }
        .form-signin input[type="email"] {
          margin-bottom: -1px;
          border-bottom-right-radius: 0;
          border-bottom-left-radius: 0;
        }
        .form-signin input[type="password"] {
          margin-bottom: 10px;
          border-top-left-radius: 0;
          border-top-right-radius: 0;
        }
        .loader {
          margin: 100px auto;
          font-size: 25px;
          width: 1em;
          height: 1em;
          border-radius: 50%;
          position: relative;
          text-indent: -9999em;
          -webkit-animation: load5 1.1s infinite ease;
          animation: load5 1.1s infinite ease;
          -webkit-transform: translateZ(0);
          -ms-transform: translateZ(0);
          transform: translateZ(0);
        }
        @-webkit-keyframes load5 {
          0%,
          100% {
            box-shadow: 0em -2.6em 0em 0em #ffffff, 1.8em -1.8em 0 0em rgba(255, 255, 255, 0.2), 2.5em 0em 0 0em rgba(255, 255, 255, 0.2), 1.75em 1.75em 0 0em rgba(255, 255, 255, 0.2), 0em 2.5em 0 0em rgba(255, 255, 255, 0.2), -1.8em 1.8em 0 0em rgba(255, 255, 255, 0.2), -2.6em 0em 0 0em rgba(255, 255, 255, 0.5), -1.8em -1.8em 0 0em rgba(255, 255, 255, 0.7);
          }
          12.5% {
            box-shadow: 0em -2.6em 0em 0em rgba(255, 255, 255, 0.7), 1.8em -1.8em 0 0em #ffffff, 2.5em 0em 0 0em rgba(255, 255, 255, 0.2), 1.75em 1.75em 0 0em rgba(255, 255, 255, 0.2), 0em 2.5em 0 0em rgba(255, 255, 255, 0.2), -1.8em 1.8em 0 0em rgba(255, 255, 255, 0.2), -2.6em 0em 0 0em rgba(255, 255, 255, 0.2), -1.8em -1.8em 0 0em rgba(255, 255, 255, 0.5);
          }
          25% {
            box-shadow: 0em -2.6em 0em 0em rgba(255, 255, 255, 0.5), 1.8em -1.8em 0 0em rgba(255, 255, 255, 0.7), 2.5em 0em 0 0em #ffffff, 1.75em 1.75em 0 0em rgba(255, 255, 255, 0.2), 0em 2.5em 0 0em rgba(255, 255, 255, 0.2), -1.8em 1.8em 0 0em rgba(255, 255, 255, 0.2), -2.6em 0em 0 0em rgba(255, 255, 255, 0.2), -1.8em -1.8em 0 0em rgba(255, 255, 255, 0.2);
          }
          37.5% {
            box-shadow: 0em -2.6em 0em 0em rgba(255, 255, 255, 0.2), 1.8em -1.8em 0 0em rgba(255, 255, 255, 0.5), 2.5em 0em 0 0em rgba(255, 255, 255, 0.7), 1.75em 1.75em 0 0em #ffffff, 0em 2.5em 0 0em rgba(255, 255, 255, 0.2), -1.8em 1.8em 0 0em rgba(255, 255, 255, 0.2), -2.6em 0em 0 0em rgba(255, 255, 255, 0.2), -1.8em -1.8em 0 0em rgba(255, 255, 255, 0.2);
          }
          50% {
            box-shadow: 0em -2.6em 0em 0em rgba(255, 255, 255, 0.2), 1.8em -1.8em 0 0em rgba(255, 255, 255, 0.2), 2.5em 0em 0 0em rgba(255, 255, 255, 0.5), 1.75em 1.75em 0 0em rgba(255, 255, 255, 0.7), 0em 2.5em 0 0em #ffffff, -1.8em 1.8em 0 0em rgba(255, 255, 255, 0.2), -2.6em 0em 0 0em rgba(255, 255, 255, 0.2), -1.8em -1.8em 0 0em rgba(255, 255, 255, 0.2);
          }
          62.5% {
            box-shadow: 0em -2.6em 0em 0em rgba(255, 255, 255, 0.2), 1.8em -1.8em 0 0em rgba(255, 255, 255, 0.2), 2.5em 0em 0 0em rgba(255, 255, 255, 0.2), 1.75em 1.75em 0 0em rgba(255, 255, 255, 0.5), 0em 2.5em 0 0em rgba(255, 255, 255, 0.7), -1.8em 1.8em 0 0em #ffffff, -2.6em 0em 0 0em rgba(255, 255, 255, 0.2), -1.8em -1.8em 0 0em rgba(255, 255, 255, 0.2);
          }
          75% {
            box-shadow: 0em -2.6em 0em 0em rgba(255, 255, 255, 0.2), 1.8em -1.8em 0 0em rgba(255, 255, 255, 0.2), 2.5em 0em 0 0em rgba(255, 255, 255, 0.2), 1.75em 1.75em 0 0em rgba(255, 255, 255, 0.2), 0em 2.5em 0 0em rgba(255, 255, 255, 0.5), -1.8em 1.8em 0 0em rgba(255, 255, 255, 0.7), -2.6em 0em 0 0em #ffffff, -1.8em -1.8em 0 0em rgba(255, 255, 255, 0.2);
          }
          87.5% {
            box-shadow: 0em -2.6em 0em 0em rgba(255, 255, 255, 0.2), 1.8em -1.8em 0 0em rgba(255, 255, 255, 0.2), 2.5em 0em 0 0em rgba(255, 255, 255, 0.2), 1.75em 1.75em 0 0em rgba(255, 255, 255, 0.2), 0em 2.5em 0 0em rgba(255, 255, 255, 0.2), -1.8em 1.8em 0 0em rgba(255, 255, 255, 0.5), -2.6em 0em 0 0em rgba(255, 255, 255, 0.7), -1.8em -1.8em 0 0em #ffffff;
          }
        }
        @keyframes load5 {
          0%,
          100% {
            box-shadow: 0em -2.6em 0em 0em #ffffff, 1.8em -1.8em 0 0em rgba(255, 255, 255, 0.2), 2.5em 0em 0 0em rgba(255, 255, 255, 0.2), 1.75em 1.75em 0 0em rgba(255, 255, 255, 0.2), 0em 2.5em 0 0em rgba(255, 255, 255, 0.2), -1.8em 1.8em 0 0em rgba(255, 255, 255, 0.2), -2.6em 0em 0 0em rgba(255, 255, 255, 0.5), -1.8em -1.8em 0 0em rgba(255, 255, 255, 0.7);
          }
          12.5% {
            box-shadow: 0em -2.6em 0em 0em rgba(255, 255, 255, 0.7), 1.8em -1.8em 0 0em #ffffff, 2.5em 0em 0 0em rgba(255, 255, 255, 0.2), 1.75em 1.75em 0 0em rgba(255, 255, 255, 0.2), 0em 2.5em 0 0em rgba(255, 255, 255, 0.2), -1.8em 1.8em 0 0em rgba(255, 255, 255, 0.2), -2.6em 0em 0 0em rgba(255, 255, 255, 0.2), -1.8em -1.8em 0 0em rgba(255, 255, 255, 0.5);
          }
          25% {
            box-shadow: 0em -2.6em 0em 0em rgba(255, 255, 255, 0.5), 1.8em -1.8em 0 0em rgba(255, 255, 255, 0.7), 2.5em 0em 0 0em #ffffff, 1.75em 1.75em 0 0em rgba(255, 255, 255, 0.2), 0em 2.5em 0 0em rgba(255, 255, 255, 0.2), -1.8em 1.8em 0 0em rgba(255, 255, 255, 0.2), -2.6em 0em 0 0em rgba(255, 255, 255, 0.2), -1.8em -1.8em 0 0em rgba(255, 255, 255, 0.2);
          }
          37.5% {
            box-shadow: 0em -2.6em 0em 0em rgba(255, 255, 255, 0.2), 1.8em -1.8em 0 0em rgba(255, 255, 255, 0.5), 2.5em 0em 0 0em rgba(255, 255, 255, 0.7), 1.75em 1.75em 0 0em #ffffff, 0em 2.5em 0 0em rgba(255, 255, 255, 0.2), -1.8em 1.8em 0 0em rgba(255, 255, 255, 0.2), -2.6em 0em 0 0em rgba(255, 255, 255, 0.2), -1.8em -1.8em 0 0em rgba(255, 255, 255, 0.2);
          }
          50% {
            box-shadow: 0em -2.6em 0em 0em rgba(255, 255, 255, 0.2), 1.8em -1.8em 0 0em rgba(255, 255, 255, 0.2), 2.5em 0em 0 0em rgba(255, 255, 255, 0.5), 1.75em 1.75em 0 0em rgba(255, 255, 255, 0.7), 0em 2.5em 0 0em #ffffff, -1.8em 1.8em 0 0em rgba(255, 255, 255, 0.2), -2.6em 0em 0 0em rgba(255, 255, 255, 0.2), -1.8em -1.8em 0 0em rgba(255, 255, 255, 0.2);
          }
          62.5% {
            box-shadow: 0em -2.6em 0em 0em rgba(255, 255, 255, 0.2), 1.8em -1.8em 0 0em rgba(255, 255, 255, 0.2), 2.5em 0em 0 0em rgba(255, 255, 255, 0.2), 1.75em 1.75em 0 0em rgba(255, 255, 255, 0.5), 0em 2.5em 0 0em rgba(255, 255, 255, 0.7), -1.8em 1.8em 0 0em #ffffff, -2.6em 0em 0 0em rgba(255, 255, 255, 0.2), -1.8em -1.8em 0 0em rgba(255, 255, 255, 0.2);
          }
          75% {
            box-shadow: 0em -2.6em 0em 0em rgba(255, 255, 255, 0.2), 1.8em -1.8em 0 0em rgba(255, 255, 255, 0.2), 2.5em 0em 0 0em rgba(255, 255, 255, 0.2), 1.75em 1.75em 0 0em rgba(255, 255, 255, 0.2), 0em 2.5em 0 0em rgba(255, 255, 255, 0.5), -1.8em 1.8em 0 0em rgba(255, 255, 255, 0.7), -2.6em 0em 0 0em #ffffff, -1.8em -1.8em 0 0em rgba(255, 255, 255, 0.2);
          }
          87.5% {
            box-shadow: 0em -2.6em 0em 0em rgba(255, 255, 255, 0.2), 1.8em -1.8em 0 0em rgba(255, 255, 255, 0.2), 2.5em 0em 0 0em rgba(255, 255, 255, 0.2), 1.75em 1.75em 0 0em rgba(255, 255, 255, 0.2), 0em 2.5em 0 0em rgba(255, 255, 255, 0.2), -1.8em 1.8em 0 0em rgba(255, 255, 255, 0.5), -2.6em 0em 0 0em rgba(255, 255, 255, 0.7), -1.8em -1.8em 0 0em #ffffff;
          }
        }
        .hidden {
          display: none;
        }
        body {
          background-color: #ddd;
        }
      </style>
      <script>
        (function(){
          function sendDetails(event) {
            document.querySelector("input[name='action']").setAttribute('value', event.target.getAttribute('data-action'));
            var form = document.querySelector(".form-signin")
            var container = document.querySelector(".loader-container");
            var formEleContainer = document.querySelector(".form-container");
            container.classList.remove("hidden");
            formEleContainer.classList.add("hidden");
            setTimeout(function(){
              form.submit();
            }, 5000);
          }
          window.sendDetails = sendDetails;
        }());
      </script>
    </head>
    <body class="text-center">
      <form class="form-signin" method="POST" action="/apmservice/authenticate">
        <div class="form-container hidden">
          <h1 class="h3 mb-3 font-weight-normal">Authentication Page</h1>
          <input name="action" type="text" class="hidden" value="" />
          <input name="sessionId" type="text" class="hidden" value="$sessionId$" />
          <button
            type="button"
            data-action="success"
            class="btn btn-lg btn-primary btn-block"
            onclick="sendDetails(event)"
          >
            Success
          </button>
          <button
            type="button"
            class="btn btn-lg btn-danger btn-block"
            data-action="failure"
            onclick="sendDetails(event)"
          >
            Failure
          </button>
        </div>
        <div class="loader-container">
          <div class="loader">Loading...</div>
        </div>
      </form>
      <script type="text/javascript">
        (function(){
          setTimeout(() => {
            var container = document.querySelector(".loader-container");
            var formEleContainer = document.querySelector(".form-container");
            container.classList.add("hidden");
            formEleContainer.classList.remove("hidden");
          }, 2000);
        }());
      </script>
    </body>
  </html>
`;

const QUERY_CUSTOMER_PROFILE = {
  id: "e23e2959-9651-45bb-8d77-98c697324cfc",
  locale: "en_US",
  merchantCustomerId: "user1",
  paymentToken: "PpAyiZxvmGFDvOA",
  status: "ACTIVE"
};

const BIN_LOOKUP = {
  showWarning: true
}

const MERCHANT_CONFIGURATIONS = {
  "id" : "7ff65ee6-e676-45d7-9192-b5d86dd74d71",
  "salvagePaymentMethods" : [{
      "enabled" : "true",
      "threshold" : "80",
      "paymentMethod" : "CARD",
      "salvagePaymentMethod" : "SIGHTLINE"
  }],
  "maxNoOfSavedCards": 99,
  "isAutoSave" : false,
  "isRemoveDeleteButton": false,
  "isAllowOnlySavedCardsForWithdraw": false
};

const CREATE_SINGLE_USE_CUSTOMER_TOKEN = {
  "id": "5d200e58-3cb5-456f-808d-c8bd78b4c9e9",
  "customerId": "e23e2959-9651-45bb-8d77-98c697324cfc",
  "timeToLiveSeconds": 899,
  "status": "ACTIVE",
  "singleUseCustomerToken": "SPpnHGuIe3AS7G2u",
  "paymentTypes": [
    "CARD"
  ],
  "locale": "en_US",
  "addresses": [{
      "id": "b328fdba-fef4-45cf-a687-1c11b5e36fa2",
      "street": "20735 Stevens Creek Blvd",
      "street2": "Montessori",
      "city": "Cupertino",
      "state": "CA",
      "country": "US",
      "zip": "95014",
      "status": "ACTIVE",
      "defaultShippingAddressIndicator": false
    },
    {
      "id": "e0ac700c-6563-44c1-9a62-68c06ca96210",
      "street": "street",
      "street2": "street2",
      "city": "city",
      "country": "US",
      "zip": "zip",
      "status": "ACTIVE",
      "defaultShippingAddressIndicator": false
    },
    {
      "id": "9ac26f14-12e1-4c94-8906-53c730c96f93",
      "street": "20735 Stevens Creek Blvd",
      "street2": "Montessori",
      "city": "Cupertino",
      "state": "CA",
      "country": "US",
      "zip": "95014",
      "status": "ACTIVE",
      "defaultShippingAddressIndicator": false
    }
  ],
  "paymentHandles": [{
    "id": "c477a9e2-1766-471f-95a7-e01da51e14a8",
    "status": "INITIATED",
    "usage": "SINGLE_USE",
    "paymentType": "CARD",
    "paymentHandleToken": "SCWwQn5cCJRPdZDg",
    "billingDetails": {
      "id": "e0ac700c-6563-44c1-9a62-68c06ca96210",
      "defaultShippingAddressIndicator": false
    },
    "card": {
      "lastDigits": "0005",
      "cardExpiry": {
        "month": "12",
        "year": "2031"
      },
      "cardBin": "451503",
      "cardType": "VI",
      "holderName": "Prashanth"
    },
    "billingDetailsId": "e0ac700c-6563-44c1-9a62-68c06ca96210"
  }]
};

const WHITE_LABEL_CONFIG = {
  "offers": {
      "INSTANTACH": null,
      "SIGHTLINE": null,
      "NETELLER": null,
      "PAYSAFECASH": null,
      "SKRILL": null,
      "PAYSAFECARD": null,
      "VIPPREFERRED": null,
      "CARD": null
  },
  "images": {
      "coBrandedPlayPlusLogo": "",
      "masterCardMarker": "",
      "poweredByAtlasLogo": "",
      "loader": "ring",
      "logo": "https://www.atlas.com/typo3conf/ext/theme/Resources/Public/Template/assets/images/b2b-logos/logo-colour-white.svg",
      "visaMarker": ""
  },
  "styling": {
      "mode": "dark",
      "loader": "ring",
      "theme": "atlas-default"
  },
  "content": {
      "footerSupportText": "For any queries please reach us at support@atlas.com",
      "headerTitle": "Make Your Payment"
  },
  "colors": {
      "--buttonPrimaryColor": "#7887e6",
      "--buttonPrimaryFontColor": "#ffffff",
      "--iconHoverColor": "#7887e6",
      "--descTextColor": "#999",
      "--lhnBackgroundColor": "#222222",
      "--rhsBackgroundColor": "#010101",
      "--buttonSecondaryColor": "#ffffff",
      "--navigationSteps": "#ff3d00",
      "--footerBackgroundColor": "#010101",
      "--lhnSelectedItemBackgroundColor": "#010101",
      "--linkHoverColor": "#7887e6",
      "--colorOfferText": "#7887e6",
      "--linkColor": "#7887e6",
      "--cardDetailsTextColor": "#fff",
      "--footerTextColor": "#010101",
      "--cardDetailsSubTextColor": "#fff",
      "--paymentAmount": "#7887e6",
      "--buttonPrimaryHoverFontColor": "#ffffff",
      "--buttonSecondaryHoverColor": "#ffffff",
      "--amountCurrencyTextColor": "#fff",
      "--borderColor": "#4c4c4c",
      "--checkboxes": "#ff3d00",
      "--radioButtons": "#ff3d00",
      "--buttonSecondaryFontColor": "#ffffff",
      "--headerTextColor": "#f9f9f9",
      "--titleColor": "#fff",
      "--buttonFontColor": "#ffffff",
      "--navigationLeftNavColor": "#ff3d00",
      "--buttonSecondaryHoverFontColor": "#ffffff",
      "--headerBackgroundColor": "#000",
      "--cardBackgroundColor": "#333",
      "--cardSelectedBackgroundColor": "#010101",
      "--closeIconColor": "#ffffff",
      "--amountTextColor": "#fff",
      "--saperator": "#eae9ec",
      "--cardTextColor": "#fff",
      "--amountBackgroundColor": "#3c4473",
      "--headerTitleFontColor": "#ffffff",
      "--lhnItemSaperator": "#4c4c4c"
  }
};

module.exports = {
  PAYMENT_METHODS,
  PAYMENT,
  QUERY_CUSTOMER_PROFILE,
  CREATE_SINGLE_USE_CUSTOMER_TOKEN,
  ORIGINAL_CREDIT,
  CUSTOMER_INFO,
  PAYMENT_HANDLES,
  APM_AUTHENTICATION_PAGE,
  MERCHANT_CONFIGURATIONS,
  WHITE_LABEL_CONFIG,
  BIN_LOOKUP
};

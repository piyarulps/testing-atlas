var atlas = atlas || {};
atlas.cardValidationPatterns = {
  VISA: {
    name: "Visa",
    pattern: "^4\\d*$",
    lengths: [16],
    codeLength: 3
  },
  MASTERCARD: {
    name: "MasterCard",
    pattern: "^(5[1-5]|222[1-8]|2229[0-9]|22[3-9]|2[3-6]|27[01]|2720[0-8]|27209)\\d*$",
    lengths: [16],
    codeLength: 3
  },
  AMERICAN_EXPRESS: {
    name: "American Express",
    pattern: "^3[47]\\d*$",
    lengths: [15],
    codeLength: 4
  },
  DINERS_CLUB: {
    name: "Diners Club",
    pattern: "^(3(0([0-5]))|3095|36|38|39)\\d*$",
    lengths: [14],
    codeLength: 3
  },
  DISCOVER: {
    name: "Discover",
    pattern: "^6(011(0[0-3]|0[5-9]|2|3|4|7[47]|8[6-9]|9)|4[4-9]|5[0-9])\\d*$",
    lengths: [16, 19],
    codeLength: 3
  },
  JCB: {
    name: "JCB",
    pattern: "^3(0(8[89]|9[0-4]|9[6-9])|1(0[0-2]|1[2-9]|20|5[8-9])|3(3[7-9]|34)|5(28|29[0-8]|299|[3-8]))\\d*$",
    lengths: [16],
    codeLength: 3
  },
  UNIONPAY: {
    name: "UnionPay",
    pattern: "^(624|625|626|628[2-8]|81[0-6]|817[0-1]|62212[6-9]|6221[3-9]|622[2-8]|6229[01]|62292[0-5])\\d*$",
    lengths: [16, 17, 18, 19],
    codeLength: 3
  },
  MAESTRO: {
    name: "Maestro",
    pattern: "^(5((0[0-9])|[5-9])|6[0-9])\\d*$",
    lengths: [12, 13, 14, 15, 16, 17, 18, 19],
    overridenBy: ["DINERS_CLUB", "DISCOVER", "UNIONPAY", "JCB"],
    codeLength: 3
  }
};
atlas.decimalPlaces = {
  BHD: 3,
  BYR: 0,
  JPY: 0,
  JOD: 3,
  KRW: 0,
  KWD: 3,
  LYD: 3,
  OMR: 3,
  PYG: 0,
  TND: 3,
  VND: 0
};

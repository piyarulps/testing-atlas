import {
  createContainer,
  createProxyListener,
  emptyInput,
  enterInputValue,
  getContainerInput,
  matchError,
  removeContainers,
  waitForPatterns,
} from '../api-component-util/test-util';

declare let paysafe: any;

describe('[API Test] Card brand recognition.', () => {
  const VISA_NAME = 'Visa';
  const VISA_PREFIX = '4';
  const ALL_CARD_IIN = [
    {
      name: VISA_NAME,
      prefix: [VISA_PREFIX],
    },
    {
      name: 'MasterCard',
      prefix: [
        '51',
        '52',
        '53',
        '54',
        '55',
        '2221',
        '2222',
        '2223',
        '2224',
        '2225',
        '2226',
        '2227',
        '2228',
        '2229',
        '23',
        '24',
        '25',
        '26',
        '270',
        '271',
        '2720',
      ],
    },
    {
      name: 'American Express',
      prefix: ['34', '37'],
    },
    {
      name: 'Diners Club',
      prefix: ['300', '301', '302', '303', '304', '305', '36', '38', '39'],
    },
    {
      name: 'Discover',
      prefix: ['601105', '650', '644'],
    },
    {
      name: 'JCB',
      prefix: [
        '30889',
        '3090',
        '3100',
        '3101',
        '3102',
        '3112',
        '3120',
        '3337',
        '3339',
        '3334',
        '3528',
        '35290',
        '35299',
        '353',
        '354',
        '355',
        '356',
        '357',
        '358',
      ],
    },
    {
      name: 'UnionPay',
      prefix: [
        '624',
        '625',
        '626',
        '6282',
        '810',
        '8170',
        '8171',
        '622126',
        '62213',
        '62222',
        '62290',
        '62291',
        '622920',
      ],
    },
    {
      name: 'Maestro',
      prefix: ['5018', '5020', '5038', '564182', '633110', '6333', '6759', '6759', '6761', '6761', '6763', '676774'],
    },
  ];

  let cardNumberContainer: HTMLDivElement;
  let cardNumberInput: HTMLInputElement;
  let cvvContainer: HTMLDivElement;
  let expiryDateContainer: HTMLDivElement;

  let instance: any;

  const fieldValueChangeProxy = createProxyListener();
  const cardBrandRecognitionProxy = createProxyListener();
  const onCardBrandRecognitionProxy = createProxyListener();

  beforeAll((done: DoneFn) => {
    cardNumberContainer = createContainer('paysafe', 'card-number');
    cvvContainer = createContainer('paysafe', 'cvv');
    expiryDateContainer = createContainer('paysafe', 'expiry-date');

    const API_KEY
      = 'aWRfMTAwMzU3NjY1MF9jdXN0b21lclByb2ZpbGU6Qi1xYTItMC01ODE4YzdkYy0wLTMwMmMwMjE0MmE1NWI5MzlhNz'
      + 'Q4MWQ3NDZlZjI1Y2ZmOWRlZDRjY2FhMTJkYzljZTAyMTQxM2M5ZjEwN2FkNDM0NWU3Y2E4NjUyOGQ3M2RkNGUwOWVlM2M4YjRh';
    paysafe.fields.setup(API_KEY, (setupInstance: any, error: any): void => {
      expect(setupInstance).not.toBeNull();
      expect(error).toBeNull(JSON.stringify(error));

      if (setupInstance) {
        instance = setupInstance;
        instance.fields.cardNumber.fieldValueChange(fieldValueChangeProxy.callback);
        instance.cardBrandRecognition(cardBrandRecognitionProxy.callback);
        instance.on('CardBrandRecognition', onCardBrandRecognitionProxy.callback);
        cardNumberInput = getContainerInput(cardNumberContainer);
        waitForPatterns(10, 1, () =>
          setTimeout(done, 1));
      } else {
        fail('No instance obtained');
      }
    });
  });

  afterEach((done: DoneFn) => {
    emptyInput(cardNumberInput, fieldValueChangeProxy, () =>
      setTimeout(done, 1));
  });

  afterAll(() => {
    removeContainers(cardNumberContainer, cvvContainer, expiryDateContainer);
  });

  // for full execution replace [cardInfo.prefix[0]] with cardInfo.prefix
  ALL_CARD_IIN.forEach((cardInfo) => {
    [cardInfo.prefix[0]].forEach((prefix) => {
      it(`should notify for card brand with ${cardInfo.name} when prefix is ${prefix}`, (done: DoneFn) => {
        cardBrandRecognitionProxy.listener = createListener(cardInfo.name, cardBrandRecognitionProxy, done, 6);
        enterInputValue(cardNumberInput, prefix);
      });
    });
  });

  it(`should return ${VISA_NAME} from get card brand when prefix is ${VISA_PREFIX}`, (done: DoneFn) => {
    enterInputValue(cardNumberInput, VISA_PREFIX);
    setTimeout(() => {
      expect(instance.getCardBrand()).toEqual(VISA_NAME);
      done();
    }, 100);
  });

  it("should throw error if invalid callback parameter passed - 'undefined'", () => {
    try {
      instance.cardBrandRecognition(undefined);
      fail();
    } catch (err) {
      matchError(err, '9004', 'Callback should be function.');
    }
  });

  function createListener(expectedName: string, proxy: any, done: DoneFn, maxInvocation: number): any {
    if (maxInvocation <= 0) {
      fail();
    }
    return (eventInstance: any, event: any): void => {
      if (event.data.cardBrand) {
        proxy.listener = undefined;
        expect(eventInstance).toBe(instance);
        expect(event.type).toEqual('CardBrandRecognition');
        if (event.data.cardBrand !== expectedName && event.data.cardBrand === 'Maestro') {
          proxy.listener = createListener(expectedName, proxy, done, --maxInvocation);
          return;
        }

        expect(event.data.cardBrand).toEqual(expectedName);
        expect(eventInstance.getCardBrand()).toEqual(expectedName);
        setTimeout(done, 1);
      }
    };
  }
});

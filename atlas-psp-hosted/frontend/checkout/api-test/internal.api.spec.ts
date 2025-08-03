export {};
declare let paysafe: any;

describe('[API TEST] AppComponent.', () => {
  const API_KEY = 'aWRfMTAwMzU3NjY1MF9jdXN0b21lclByb2ZpbGU6Qi1xYTItMC01ODE4YzdkYy0wLTMwMmMwMjE0MmE1NWI5MzlhNz'
    + 'Q4MWQ3NDZlZjI1Y2ZmOWRlZDRjY2FhMTJkYzljZTAyMTQxM2M5ZjEwN2FkNDM0NWU3Y2E4NjUyOGQ3M2RkNGUwOWVlM2M4YjRh';
  const CARD_NUMBER = '4111111111111111';
  const CVV_VALID = '111';
  const CVV_NOT_ENROLLED_CARD = '556';
  const UUID_LENGTH = 36;

  let options: any;
  let optionsWith3ds: any;
  let eftOptionsWithBillingAddress: any;

  beforeEach(() => {
    options = {
      amount: 500,
      currency: 'USD',
      companyName: 'Heavy Metal Ltd.',
      environment: {
        url: 'http://localhost:9876/',
        assetsUrl: 'http://localhost:9876/',
      },
      holderName: 'John Smith',
      preferredPaymentMethod: 'cards',
    };

    optionsWith3ds = {
      ...options,
      accounts: {
        CC: 1234567890,
      },
    };

    eftOptionsWithBillingAddress = {
      ...options,
      preferredPaymentMethod: 'directdebit',
      currency: 'CAD',
      billingAddress: {
        city: 'Varna',
        country: 'CA',
        zip: '1000',
        street: 'Vesko Marinov N1',
      },
    };
  });

  afterEach(() => {
    clearHtml();
  });

  it('should result with payment token and payment method when invoked without 3DS details', (done: DoneFn) => {
    paysafe.checkout.setup(API_KEY, options, (instance: any, errorResponse: any, tokenizationResult: any) => {
      expect(errorResponse).toBeNull('errorResponse is not null');
      expect(tokenizationResult.token).toEqual(CARD_NUMBER);
      expect(tokenizationResult.paymentMethod).toEqual('Cards');
      done();
    });
    waitForCardsToBePresent(() => {
      enterCardDetails(CVV_VALID);
      clickPayNow();
    });
  }, 10000);

  it('should result with payment token and payment method on successful authorization', (done: DoneFn) => {
    paysafe.checkout.setup(API_KEY, optionsWith3ds, (instance: any, errorResponse: any, tokenizationResult: any) => {
      expect(errorResponse).toBeNull('errorResponse is not null');
      expect(tokenizationResult.token).toBe('d33tret4t');
      expect(tokenizationResult.paymentMethod).toEqual('Cards');
      done();
    });
    waitForCardsToBePresent(() => {
      // Success 3DS CVV
      enterCardDetails('555');
      clickPayNow();
    });
  }, 10000);

  it('should result with payment token and payment method when card is not enrolled', (done: DoneFn) => {
    paysafe.checkout.setup(API_KEY, optionsWith3ds, (instance: any, errorResponse: any, tokenizationResult: any) => {
      expect(errorResponse).toBeNull('errorResponse is not null');
      expect(tokenizationResult.token).toBe(CARD_NUMBER);
      expect(tokenizationResult.paymentMethod).toEqual('Cards');
      done();
    });
    waitForCardsToBePresent(() => {
      enterCardDetails(CVV_NOT_ENROLLED_CARD);
      clickPayNow();
    });
  }, 10000);

  it('should result with payment token and payment method when correct direct debit details used', (done: DoneFn) => {
    const transitNumber = '54236';
    const institutionId = '321';
    paysafe.checkout.setup(
      API_KEY,
      eftOptionsWithBillingAddress,
      (instance: any, errorResponse: any, tokenizationResult: any) => {
        expect(errorResponse).toBeNull('errorResponse is not null');
        expect(tokenizationResult.token).toBe(transitNumber);
        expect(tokenizationResult.paymentMethod).toEqual('DirectDebit');
        done();
      },
    );
    waitForDirectDebitToBePresent(() => {
      clickPayNow();
      enterEFTDetails('800000000001', transitNumber, institutionId);
      clickPayNow();
    });
  }, 10000);

  it('should result with error when error for invalid BillingAddress is return from CV', (done: DoneFn) => {
    paysafe.checkout.setup(API_KEY, options, (instance: any, errorResponse: any, tokenizationResult: any) => {
      expect(tokenizationResult.token).toBeNull('paymentToken is not null');
      expect(errorResponse.code).toBe('9047');
      expect(errorResponse.detailedMessage).toBe('BillingAddress city should be valid city.');
      expect(errorResponse.message).toBe('There was an error (9047), please contact our support.');
      expect(errorResponse.correlationId.length).toEqual(UUID_LENGTH);
      done();
    });
    waitForCardsToBePresent(() => {
      // Invalid city CVV
      enterCardDetails('905');
      clickPayNow();
    });
  }, 10000);

  it('should result with error when error for invalid useAccountDetails.addCardAttemptsForLastDay is passed', (done: DoneFn) => {
    paysafe.checkout.setup(API_KEY, options, (instance: any, errorResponse: any, tokenizationResult: any) => {
      expect(tokenizationResult.token).toBeNull('paymentToken is not null');
      expect(errorResponse.code).toBe('9143');
      expect(errorResponse.detailedMessage).toBe(
        'ThreeDS userAccountDetails.addCardAttemptsForLastDay has to be a number between 0 and 999.',
      );
      expect(errorResponse.message).toBe('There was an error (9143), please contact our support.');
      expect(errorResponse.correlationId.length).toEqual(UUID_LENGTH);
      done();
    });
    waitForCardsToBePresent(() => {
      // 3DS Validation failed CVV
      enterCardDetails('777');
      clickPayNow();
    });
  }, 10000);

  it('should result with error when unhandled error is return from CV', (done: DoneFn) => {
    paysafe.checkout.setup(API_KEY, options, (instance: any, errorResponse: any, tokenizationResult: any) => {
      expect(tokenizationResult.token).toBeNull('paymentToken is not null');
      expect(errorResponse.code).toBe('5021');
      expect(errorResponse.detailedMessage).toBe('Your transaction request has been declined.');
      expect(errorResponse.message).toBe('There was an error (5021), please contact our support.');
      expect(errorResponse.correlationId.length).toEqual(UUID_LENGTH);
      done();
    });
    waitForCardsToBePresent(() => {
      // Transaction declined CVV
      enterCardDetails('901');
      clickPayNow();
    });
  }, 10000);

  it('should invoke closeCallback with BeforePayment', (done: DoneFn) => {
    paysafe.checkout.setup(
      API_KEY,
      options,
      () => { /** Empty function */ },
      (stage: any) => {
        expect(stage).toBe('BeforePayment');
        done();
      },
    );
    waitForCardsToBePresent(() => {
      enterCardDetails(CVV_VALID);
      clickClose();
    });
  }, 10000);

  it('should invoke closeCallback with AfterPayment', (done: DoneFn) => {
    paysafe.checkout.setup(
      API_KEY,
      options,
      (instance: any) => {
        instance.showSuccessScreen();
        clickClose();
      },
      (stage: any) => {
        expect(stage).toBe('AfterPayment');
        done();
      },
    );
    waitForCardsToBePresent(() => {
      enterCardDetails(CVV_VALID);
      clickPayNow();
    });
  }, 10000);

  it('should invoke closeCallback with DuringPayment', (done: DoneFn) => {
    paysafe.checkout.setup(
      API_KEY,
      options,
      () => {
        clickClose();
      },
      (stage: any) => {
        expect(stage).toBe('DuringPayment');
        done();
      },
    );
    waitForCardsToBePresent(() => {
      enterCardDetails(CVV_VALID);
      clickPayNow();
    });
  }, 10000);

  it('should not close checkout after payment', (done: DoneFn) => {
    paysafe.checkout.setup(API_KEY, options, (instance: any) => {
      expect(instance.isOpen()).toBeTruthy('checkout is closed');
      done();
    });
    waitForCardsToBePresent(() => {
      enterCardDetails(CVV_VALID);
      clickPayNow();
    });
  }, 10000);

  it('should close checkout when close function is invoked', (done: DoneFn) => {
    let checkoutInstance: any;
    paysafe.checkout.setup(
      API_KEY,
      options,
      (instance: any) => {
        checkoutInstance = instance;
        instance.close();
      },
      () => {
        expect(checkoutInstance.isOpen()).toBeFalsy('checkout is not closed');
        done();
      },
    );
    waitForCardsToBePresent(() => {
      enterCardDetails(CVV_VALID);
      clickPayNow();
    });
  }, 10000);

  it('should result with saveInstrument and setInstrumentAsDefault null when checkboxes are hidden', (done: DoneFn) => {
    paysafe.checkout.setup(API_KEY, options, (instance: any, errorResponse: any, tokenizationResult: any) => {
      expect(errorResponse).toBeNull('errorResponse is not null');
      expect(tokenizationResult.paymentMethod).toEqual('Cards');
      expect(tokenizationResult.saveInstrument).toBeNull();
      expect(tokenizationResult.setInstrumentAsDefault).toBeNull();
      done();
    });
    waitForCardsToBePresent(() => {
      enterCardDetails(CVV_VALID);
      clickPayNow();
    });
  }, 10000);

  it('should result with saveInstrument and setInstrumentAsDefault when paying', (done: DoneFn) => {
    options.showSaveCardCheckboxes = true;
    paysafe.checkout.setup(API_KEY, options, (instance: any, errorResponse: any, tokenizationResult: any) => {
      expect(errorResponse).toBeNull('errorResponse is not null');
      expect(tokenizationResult.paymentMethod).toEqual('Cards');
      expect(tokenizationResult.saveInstrument).toBeTruthy();
      expect(tokenizationResult.setInstrumentAsDefault).toBeFalsy();
      done();
    });
    waitForCardsToBePresent(() => {
      clickSaveCardCheckbox();
      enterCardDetails(CVV_VALID);
      clickPayNow();
    });
  }, 10000);

  it('should result with hideAmount when paying', (done: DoneFn) => {
    options.hideAmount = true;
    paysafe.checkout.setup(API_KEY, options, (instance: any, errorResponse: any, tokenizationResult: any) => {
      expect(errorResponse).toBeNull('errorResponse is not null');
      expect(tokenizationResult.paymentMethod).toEqual('Cards');
      done();
    });
    waitForCardsToBePresent(() => {
      const orderTotal: HTMLElement = getElementBySelector('.order-total');
      expect(orderTotal.innerText).toBe('');
      enterCardDetails(CVV_VALID);
      clickPayNow();
    });
  }, 10000);

  it('should result with payment token when amount 0 is passed and using 3DS V2', (done: DoneFn) => {
    options.amount = 0;
    options.accounts = {
      CC: 123456789, // Enabled for 3DS 2 Mastercard
    };
    options.threeDS = {
      useThreeDSecureVersion2: true,
    };
    paysafe.checkout.setup(API_KEY, options, (instance: any, errorResponse: any, tokenizationResult: any) => {
      expect(errorResponse).toBeNull('errorResponse is not null');
      expect(tokenizationResult.token).toBe(CARD_NUMBER);
      expect(tokenizationResult.paymentMethod).toEqual('Cards');
      done();
    });
    waitForCardsToBePresent(() => {
      enterCardDetails(CVV_NOT_ENROLLED_CARD);
      clickPayNow();
    });
  }, 10000);

  it('should show title, details and paymentDetails on successScreen', (done: DoneFn) => {
    paysafe.checkout.setup(
      API_KEY,
      options,
      (instance: any) => {
        instance.showSuccessScreen('details', 'title', 'payment');
        expectPaymentResult('details', 'title', 'payment', done);
      },
    );
    waitForCardsToBePresent(() => {
      enterCardDetails(CVV_VALID);
      clickPayNow();
    });
  }, 10000);

  it('should show title, details and paymentDetails, removing html tags on successScreen', (done: DoneFn) => {
    paysafe.checkout.setup(
      API_KEY,
      options,
      (instance: any) => {
        instance.showSuccessScreen('details', 'title', '<script>nothing</script>payment');
        expectPaymentResult('details', 'title', '&lt;script&gt;nothing&lt;/script&gt;payment', done);
      },
    );
    waitForCardsToBePresent(() => {
      enterCardDetails(CVV_VALID);
      clickPayNow();
    });
  }, 10000);

  it('should show empty title, details and paymentDetails on successScreen', (done: DoneFn) => {
    paysafe.checkout.setup(
      API_KEY,
      options,
      (instance: any) => {
        instance.showSuccessScreen('details', '', 'payment');
        expectPaymentResult('details', '', 'payment', done);
      },
    );
    waitForCardsToBePresent(() => {
      enterCardDetails(CVV_VALID);
      clickPayNow();
    });
  }, 10000);

  it('should show title, empty details and paymentDetails on successScreen', (done: DoneFn) => {
    paysafe.checkout.setup(
      API_KEY,
      options,
      (instance: any) => {
        instance.showSuccessScreen('', 'title', 'payment');
        expectPaymentResult(undefined, 'title', 'payment', done);
      },
    );
    waitForCardsToBePresent(() => {
      enterCardDetails(CVV_VALID);
      clickPayNow();
    });
  }, 10000);

  it('should show only title and details when empty paymentDetails on successScreen', (done: DoneFn) => {
    paysafe.checkout.setup(
      API_KEY,
      options,
      (instance: any) => {
        instance.showSuccessScreen('details', 'title', '');
        expectPaymentResult('details', 'title', undefined, done);
      },
    );
    waitForCardsToBePresent(() => {
      enterCardDetails(CVV_VALID);
      clickPayNow();
    });
  }, 10000);

  it('should show only title and details when no paymentDetails on successScreen', (done: DoneFn) => {
    paysafe.checkout.setup(
      API_KEY,
      options,
      (instance: any) => {
        instance.showSuccessScreen('details', 'title');
        expectPaymentResult('details', 'title', `
        <span class="detail-info"> $5.00</span> was charged to
        <div class="result-card-icon-container">
            <div class="instrument result-card-icon-item">**** **** **** 1111 </div>
            <div class="cards-brand-logo result-card-icon-item visa"></div>
        </div>
    `, done);
      },
    );
    waitForCardsToBePresent(() => {
      enterCardDetails(CVV_VALID);
      clickPayNow();
    });
  }, 10000);

  it('should show only details on successScreen', (done: DoneFn) => {
    paysafe.checkout.setup(
      API_KEY,
      options,
      (instance: any) => {
        instance.showSuccessScreen('details');
        expectPaymentResult('details', 'Payment Successful', `
        <span class="detail-info"> $5.00</span> was charged to
        <div class="result-card-icon-container">
            <div class="instrument result-card-icon-item">**** **** **** 1111 </div>
            <div class="cards-brand-logo result-card-icon-item visa"></div>
        </div>
    `, done);
      },
    );
    waitForCardsToBePresent(() => {
      enterCardDetails(CVV_VALID);
      clickPayNow();
    });
  }, 10000);

  function expectPaymentResult(details: string, title: string, paymentDetails: string, done: DoneFn): void {
    const intervalHandler: NodeJS.Timeout = setInterval(() => {
      if (getElementById('payment-result')) {
        const paymentTitleElement = getElementById('payment-result-title');
        const paymentDetailsElement = getElementBySelector('.payment-result-details');
        const detailsElement = getElementBySelector('.payment-result-note');
        expect(paymentTitleElement.innerHTML).toBe(title);
        if (details) {
          expect(detailsElement.innerHTML).toBe(details);
        } else {
          expect(detailsElement).toBeNull();
        }
        if (paymentDetails) {
          expect(paymentDetailsElement.innerHTML).toBe(paymentDetails);
        } else {
          expect(paymentDetailsElement).toBeNull();
        }
        clearInterval(intervalHandler);
        done();
      }
    }, 50);
  }

  function waitForCardsToBePresent(callback: Function): void {
    waitForExpectedElement('cards-form-name', options.holderName, callback);
  }

  function waitForDirectDebitToBePresent(callback: Function): void {
    waitForExpectedElement('street', eftOptionsWithBillingAddress.billingAddress.street, callback);
  }

  function waitForExpectedElement(elementId: string, expectedValue: string, callback: Function): void {
    const intervalHandler: NodeJS.Timeout = setInterval(() => {
      if (isExpectedValue(elementId, expectedValue)) {
        clearInterval(intervalHandler);
        callback();
      }
    }, 50);
  }

  function isExpectedValue(elementId: string, expectedValue: string): boolean {
    const element: HTMLInputElement = getElementById(elementId) as HTMLInputElement;
    if (!element) {
      return false;
    }
    return element.value === expectedValue;
  }

  function getElementById(id: string): HTMLElement {
    return getElementBySelector(`#${id}`);
  }

  function getElementBySelector(selector: string): HTMLElement {
    const checkoutIframe: HTMLIFrameElement = document.getElementById('paysafe-checkout') as HTMLIFrameElement;
    return checkoutIframe && checkoutIframe.contentDocument.querySelector(selector);
  }

  function clickPayNow(): void {
    const paymentButton: HTMLElement = getElementById('payment-button');
    paymentButton.click();
  }

  function clickSaveCardCheckbox(): void {
    const saveCardCheckbox: HTMLElement = getElementById('cards-form-remember-me');
    // Click() does not trigger onChange event
    try {
      const event: MouseEvent = new MouseEvent('click', {
        view: window,
        bubbles: true,
        cancelable: true,
      });
      saveCardCheckbox.dispatchEvent(event);
    } catch (e) {
      saveCardCheckbox.click();
    }
  }

  function clickClose(): void {
    const closeButton: HTMLElement = getElementById('close-button');
    closeButton.click();
  }

  function enterCardDetails(cvv: string, cardNumber: string = CARD_NUMBER, cardExpiry?: string): void {
    const nextMonth = `0${new Date().getMonth() + 1}`;
    const CARD_EXPIRY = `${nextMonth.substr(nextMonth.length - 2)}${(new Date().getFullYear() + 1) % 1000}`;
    cardExpiry = cardExpiry || CARD_EXPIRY;

    enterInputValue('cards-form-card', cardNumber);
    enterInputValue('cards-form-cvv', cvv);
    enterInputValue('cards-form-date', cardExpiry);
  }

  function enterEFTDetails(accountNumber: string, transitNumber: string, institutionId: string): void {
    enterInputValue('account-number', accountNumber);
    enterInputValue('transit-number', transitNumber);
    enterInputValue('institution-id', institutionId);
  }

  function enterInputValue(inputElementId: string, value: string): void {
    const input: HTMLInputElement = getElementById(inputElementId) as HTMLInputElement;
    input.focus();
    input.value = value;
    const event: KeyboardEvent = document.createEvent('Event') as KeyboardEvent;
    event.initEvent('input', true, false);
    input.dispatchEvent(event);
  }

  function clearHtml(): void {
    if (/iPad|iPhone|iPod/.test(navigator.userAgent)) {
      document.documentElement.innerHTML = '';
      return;
    }
    document.body.innerHTML = '';
  }
});

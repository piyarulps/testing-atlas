export {};
declare let paysafe: any;

describe('[API TEST] SavedCardsComponent.', () => {
  const API_KEY = 'aWRfMTAwMzU3NjY1MF9jdXN0b21lclByb2ZpbGU6Qi1xYTItMC01ODE4YzdkYy0wLTMwMmMwMjE0MmE1NWI5MzlhNz'
    + 'Q4MWQ3NDZlZjI1Y2ZmOWRlZDRjY2FhMTJkYzljZTAyMTQxM2M5ZjEwN2FkNDM0NWU3Y2E4NjUyOGQ3M2RkNGUwOWVlM2M4YjRh';
  const PAYMENT_TOKEN = 'SCXA2ey53uP5dNe5';
  const CVV_SAVED_CARD = '311';

  let options: any;
  let optionsWith3ds: any;

  beforeEach(() => {
    const iframe: HTMLElement = document.querySelector('iframe');
    if (iframe) {
      iframe.parentElement.removeChild(iframe);
    }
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
      singleUseProfileToken: 'SPDFRtg654eschyu',
    };

    optionsWith3ds = {
      ...options,
      accounts: {
        CC: 1234567890,
      },
    };
  });

  afterEach(() => {
    clearHtml();
  });

  it('should result with payment token and payment method when invoked without 3DS details', (done: DoneFn) => {
    paysafe.checkout.setup(API_KEY, options, (instance: any, errorResponse: any, tokenizationResult: any) => {
      expect(errorResponse).toBeNull('errorResponse is not null');
      expect(tokenizationResult.token).toEqual(PAYMENT_TOKEN);
      expect(tokenizationResult.paymentMethod).toEqual('Cards');
      done();
    });
    waitForSavedCardsToBePresent(() => {
      (getElementsByClassName('saved-card-details-grid').item(0) as HTMLIFrameElement).click();
      waitForExpectedElements('.form-input-label', () => {
        enterCvv(CVV_SAVED_CARD);
        clickPayNow();
      });
    });
  }, 10000);

  it('should result with payment token and payment method on successful authorization', (done: DoneFn) => {
    paysafe.checkout.setup(API_KEY, optionsWith3ds, (instance: any, errorResponse: any, tokenizationResult: any) => {
      expect(errorResponse).toBeNull('errorResponse is not null');
      expect(tokenizationResult.token).toBe(PAYMENT_TOKEN);
      expect(tokenizationResult.paymentMethod).toEqual('Cards');
      done();
    });
    waitForSavedCardsToBePresent(() => {
      (getElementsByClassName('saved-card-details-grid').item(0) as HTMLIFrameElement).click();
      waitForExpectedElements('.form-input-label', () => {
        // Saved card with 3DS successful CVV
        enterCvv('511');
        clickPayNow();
      });
    });
  }, 10000);

  it('should result with payment token and payment method when card is not enrolled', (done: DoneFn) => {
    paysafe.checkout.setup(API_KEY, optionsWith3ds, (instance: any, errorResponse: any, tokenizationResult: any) => {
      expect(errorResponse).toBeNull('errorResponse is not null');
      expect(tokenizationResult.token).toBe(PAYMENT_TOKEN);
      expect(tokenizationResult.paymentMethod).toEqual('Cards');
      done();
    });
    waitForSavedCardsToBePresent(() => {
      (getElementsByClassName('saved-card-details-grid').item(0) as HTMLIFrameElement).click();
      waitForExpectedElements('.form-input-label', () => {
        // Not enrolled card CVV
        enterCvv('956');
        clickPayNow();
      });
    });
  }, 10000);

  it('should result with error when unhandled error is return from CV', (done: DoneFn) => {
    paysafe.checkout.setup(API_KEY, options, (instance: any, errorResponse: any, tokenizationResult: any) => {
      expect(tokenizationResult.token).toBeNull('paymentToken is not null');
      expect(errorResponse.code).toBe('5021');
      expect(errorResponse.detailedMessage).toBe('Your transaction request has been declined.');
      expect(errorResponse.message).toBe('There was an error (5021), please contact our support.');
      expect(errorResponse.correlationId.length).toEqual(36);
      done();
    });
    waitForSavedCardsToBePresent(() => {
      (getElementsByClassName('saved-card-details-grid').item(0) as HTMLIFrameElement).click();
      waitForExpectedElements('.form-input-label', () => {
        // Transaction declined CVV
        enterCvv('901');
        clickPayNow();
      });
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
    waitForSavedCardsToBePresent(() => {
      (getElementsByClassName('saved-card-details-grid').item(0) as HTMLIFrameElement).click();
      waitForExpectedElements('.form-input-label', () => {
        enterCvv(CVV_SAVED_CARD);
        clickClose();
      });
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
    waitForSavedCardsToBePresent(() => {
      (getElementsByClassName('saved-card-details-grid').item(0) as HTMLIFrameElement).click();
      waitForExpectedElements('.form-input-label', () => {
        enterCvv(CVV_SAVED_CARD);
        clickPayNow();
      });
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
    waitForSavedCardsToBePresent(() => {
      (getElementsByClassName('saved-card-details-grid').item(0) as HTMLIFrameElement).click();
      waitForExpectedElements('.form-input-label', () => {
        enterCvv(CVV_SAVED_CARD);
        clickPayNow();
      });
    });
  }, 10000);

  it('should not close checkout after payment', (done: DoneFn) => {
    paysafe.checkout.setup(API_KEY, options, (instance: any) => {
      expect(instance.isOpen()).toBeTruthy('checkout is closed');
      done();
    });
    waitForSavedCardsToBePresent(() => {
      (getElementsByClassName('saved-card-details-grid').item(0) as HTMLIFrameElement).click();
      waitForExpectedElements('.form-input-label', () => {
        enterCvv(CVV_SAVED_CARD);
        clickPayNow();
      });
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
    waitForSavedCardsToBePresent(() => {
      (getElementsByClassName('saved-card-details-grid').item(0) as HTMLIFrameElement).click();
      waitForExpectedElements('.form-input-label', () => {
        enterCvv(CVV_SAVED_CARD);
        clickPayNow();
      });
    });
  }, 10000);

  it('should send modify saved card callback', (done: DoneFn) => {
    paysafe.checkout.setup(API_KEY, optionsWith3ds, () => {
      fail('Tokenize callback should not be called');
    },
    () => {
      fail('Close callback should not be called');
    },
    (instance: any, modifySavedCard: any) => {
      expect(modifySavedCard.paymentToken).toBe('SC0t42HQlmUjgwiP');
      expect(modifySavedCard.action.length).toBe(2);
      expect(modifySavedCard.action).toContain('expiryDateModified', 'setAsDefault');
      done();
    });

    waitForSavedCardsToBePresent(() => {
      getEditButton(1).click();
      waitForExpectedElements('.form-input-label', () => {
        enterInputValue('cards-form-date', '0134');
        setIsChecked('cards-form-default-card');
        clickConfirm();
      });
    });
  }, 10000);

  it('should not send modify saved card callback on error', (done: DoneFn) => {
    paysafe.checkout.setup(API_KEY, optionsWith3ds, () => {
      fail('Tokenize callback should not be called');
    },
    () => {
      fail('Close callback should not be called');
    },
    () => {
      fail('Modify Saved callback should not be called');
    });

    waitForSavedCardsToBePresent(() => {
      getEditButton(1).click();
      waitForExpectedElements('.form-input-label', () => {
        enterInputValue('cards-form-date', '1125');
        clickConfirm();
        waitForExpectedElements('#payment-result-title', () => {
          done();
        });
      });
    });
  }, 10000);

  it('should send delete saved card callback', (done: DoneFn) => {
    paysafe.checkout.setup(API_KEY, optionsWith3ds, () => {
      fail('Tokenize callback should not be called');
    },
    () => {
      fail('Close callback should not be called');
    },
    (instance: any, modifySavedCard: any) => {
      expect(modifySavedCard.paymentToken).toBe('SC0t42HQlmUjgwiP');
      expect(modifySavedCard.action.length).toBe(1);
      expect(modifySavedCard.action).toEqual(['deleted']);
      done();
    });

    waitForSavedCardsToBePresent(() => {
      getDeleteButton(1).click();
      waitForExpectedElements('.saved-card-delete-title', () => {
        clickConfirm();
      });
    });
  }, 10000);

  it('should not send delete saved card callback on error', (done: DoneFn) => {
    paysafe.checkout.setup(API_KEY, optionsWith3ds, () => {
      fail('Tokenize callback should not be called');
    },
    () => {
      fail('Close callback should not be called');
    },
    () => {
      fail('Delete callback should not be called');
    });

    waitForSavedCardsToBePresent(() => {
      getDeleteButton(0).click();
      waitForExpectedElements('.saved-card-delete-title', () => {
        clickConfirm();
        waitForExpectedElements('#payment-result-title', () => {
          done();
        });
      });
    });
  }, 10000);

  function waitForSavedCardsToBePresent(callback: Function): void {
    waitForExpectedElements('.saved-card-details-grid', callback);
  }

  function waitForExpectedElements(selector: string, callback: Function): void {
    const intervalHandler: NodeJS.Timeout = setInterval(() => {
      if (areElementsPresent(selector)) {
        clearInterval(intervalHandler);
        callback();
      }
    }, 50);
  }

  function areElementsPresent(selector: string): boolean {
    const elements: NodeListOf<HTMLElement> = getElementsBySelector(selector);
    if (!elements) {
      return false;
    }
    return elements.length > 0;
  }

  function getElementById(id: string): HTMLElement {
    const checkoutIframe: HTMLIFrameElement = document.getElementById('paysafe-checkout') as HTMLIFrameElement;
    return checkoutIframe && checkoutIframe.contentDocument.getElementById(id);
  }

  function getElementsByClassName(className: string): HTMLCollectionOf<Element> {
    const checkoutIframe: HTMLIFrameElement = document.getElementById('paysafe-checkout') as HTMLIFrameElement;
    return checkoutIframe && checkoutIframe.contentDocument.getElementsByClassName(className);
  }

  function clickPayNow(): void {
    const paymentButton: HTMLElement = getElementById('payment-button');
    paymentButton.click();
  }

  function clickClose(): void {
    const closeButton: HTMLElement = getElementById('close-button');
    closeButton.click();
  }

  function clickConfirm(): void {
    const confirmButton: HTMLElement = getElementsByClassName('confirm-button').item(0) as HTMLDivElement;
    confirmButton.click();
  }

  function enterCvv(cvv: string): void {
    enterInputValue('cards-form-cvv', cvv);
  }

  function enterInputValue(inputElementId: string, value: string): void {
    const input: HTMLInputElement = getElementById(inputElementId) as HTMLInputElement;
    input.focus();
    input.value = value;
    const event: KeyboardEvent = document.createEvent('Event') as KeyboardEvent;
    event.initEvent('input', true, false);
    input.dispatchEvent(event);
  }

  function setIsChecked(inputElementId: string): void {
    const input: HTMLInputElement = getElementById(inputElementId) as HTMLInputElement;
    input.click();
  }

  function clearHtml(): void {
    if (/iPad|iPhone|iPod/.test(navigator.userAgent)) {
      document.documentElement.innerHTML = '';
      return;
    }
    document.body.innerHTML = '';
  }

  function getEditButton(index: number): HTMLDivElement {
    return (getElementBySelector(`#saved-card-list .form-input-container:nth-child(${index + 1}) .saved-cards-actions> .actions-edit`) as HTMLDivElement);
  }

  function getDeleteButton(index: number): HTMLDivElement {
    return (getElementBySelector(`#saved-card-list .form-input-container:nth-child(${index + 1}) .saved-cards-actions> .actions-delete`) as HTMLDivElement);
  }

  function getElementBySelector(selector: string): HTMLElement {
    const checkoutIframe: HTMLIFrameElement = document.getElementById('paysafe-checkout') as HTMLIFrameElement;
    return checkoutIframe && checkoutIframe.contentDocument.querySelector(selector);
  }

  function getElementsBySelector(selector: string): NodeListOf<HTMLElement> {
    const checkoutIframe: HTMLIFrameElement = document.getElementById('paysafe-checkout') as HTMLIFrameElement;
    return checkoutIframe && checkoutIframe.contentDocument.querySelectorAll(selector);
  }
});

import { PaysafeCheckoutPage } from './app.po';
import {
  browser, Capabilities, ElementFinder, promise, protractor,
} from 'protractor';
import {
  expectStyleIsOutOfScreen,
  expectToContain,
  getEnvironmentPath,
  openCheckout,
  simulateCommunication,
  waitForAngular,
  waitForPresence,
} from './e2e-util';

/* eslint-disable no-alert, no-console */
describe('[Е2Е TEST] DirectDebitComponent.', () => {
  const VALID_ZIP = '2300aaaaaa';
  const VALID_ACCOUNT_NUMBER = '012345678912';

  let configuration: any;
  let page: PaysafeCheckoutPage;

  const flowControlSuccess: any = {
    event: 'FlowControlSuccess',
  };

  const flowControlFailure: any = {
    event: 'FlowControlFailure',
  };

  beforeAll(async (done: DoneFn) => {
    await waitForAngular();
    done();
  });

  beforeEach(async (done: DoneFn) => {
    configuration = {
      event: 'Configuration',
      message: {
        apiKey: 'API KEY',
        options: {
          amount: '1000',
          currency: 'CAD',
          companyName: 'Overlanders shop',
          holderName: 'John Smith',
          environmentUrl: getEnvironmentPath(),
          preferredPaymentMethod: 'directdebit',
          billingAddress: {
            city: 'Pernik',
            zip: '2300',
            street: 'Ivan Rilski',
            country: 'CA',
          },
          threeDS: { useThreeDSecureVersion2: false },
        },
      },
      replyEvent: 'reply-guid',
    };
    page = await openCheckout(configuration);
    done();
  });

  it('should contain all input fields of the direct debit component', async (done: DoneFn) => {
    const [street, zip, country, city] = await Promise.all([
      page.getDirectDebitStreetElement(),
      page.getDirectDebitZipElement(),
      page.getDirectDebitCountryElement(),
      page.getDirectDebitCityElement(),
    ]);

    expect(street).toBeTruthy();
    expect(zip).toBeTruthy();
    expect(country).toBeTruthy();
    expect(city).toBeTruthy();

    await page.clickPayButton();

    const [accountNumber, name, institution, transitNumber] = await Promise.all([
      page.getDirectDebitAccountNumberElement(),
      page.getDirectDebitNameElement(),
      page.getDirectDebitInstitutionIdElement(),
      page.getDirectDebitTransitNumberElement(),
    ]);

    expect(accountNumber).toBeTruthy();
    expect(name).toBeTruthy();
    expect(institution).toBeTruthy();
    expect(transitNumber).toBeTruthy();
    done();
  });

  it('should correctly display app configuration', async (done: DoneFn) => {
    const [street, zip, city, paymentButtonLabel] = await Promise.all([
      page.getDirectDebitStreetElement(),
      page.getDirectDebitZipElement(),
      page.getDirectDebitCityElement(),
      page.getPaymentButtonLabel(),
      page.getDirectDebitCountryElement(),
    ]);

    const [streetValue, zipValue, cityValue] = await Promise.all([
      street.getAttribute('value'),
      zip.getAttribute('value'),
      city.getAttribute('value'),
    ]);

    expect(streetValue).toEqual('Ivan Rilski');
    expect(zipValue).toEqual('2300');
    expect(cityValue).toEqual('Pernik');
    expect(paymentButtonLabel).toEqual('NEXT: Account Details');
    done();
  });

  it('should open direct debit without billing address supplied', async (done: DoneFn) => {
    configuration.message.options.billingAddress = undefined;
    page = await openCheckout(configuration);
    const street: ElementFinder = await page.getDirectDebitStreetElement();
    expect(await street.getAttribute('value')).toEqual('');
    done();
  });

  it('should allow inserting text at beginning of the configured fields [PSP-8024]', async (done: DoneFn) => {
    await skipBrowsersNotSupportingSendKeys(async () => {
      const startToken = '66KKaa';

      const [street, zip, city] = await Promise.all([
        page.getDirectDebitStreetElement(),
        page.getDirectDebitZipElement(),
        page.getDirectDebitCityElement(),
      ]);

      await sendKeysHome(street, startToken);
      await sendKeysHome(city, startToken);
      await sendKeysHome(zip, startToken);

      const [streetValue, zipValue, cityValue] = await Promise.all([
        street.getAttribute('value'),
        zip.getAttribute('value'),
        city.getAttribute('value'),
      ]);

      expect(streetValue).toEqual(`${startToken}Ivan Rilski`);
      expect(zipValue).toEqual(`${startToken}2300`);
      expect(cityValue).toEqual(`${startToken}Pernik`);
      done();
    });
  });

  it('should restrict keys for reached maximal length of alpha-numerical input', async (done: DoneFn) => {
    await skipBrowsersNotSupportingSendKeys(async () => {
      const zip: ElementFinder = await page.getDirectDebitZipElement();
      await zip.clear();
      await zip.sendKeys(`${VALID_ZIP}aaaaaaaaaaa`);

      const zipValue: string = await zip.getAttribute('value');
      expect(zipValue.length).toEqual(10);
      expect(zipValue).toEqual(VALID_ZIP);
      done();
    });
  });

  it('should restrict non numerical keys and length of numerical input', async (done: DoneFn) => {
    await skipBrowsersNotSupportingSendKeys(async () => {
      await page.clickPayButton();
      const accountNumber: ElementFinder = await page.getDirectDebitAccountNumberElement();
      await accountNumber.sendKeys('0a1s23a][4!aS567a$8912');
      const accountNumberValue: string = await accountNumber.getAttribute('value');

      expect(accountNumberValue.length).toEqual(12);
      expect(accountNumberValue).toEqual(VALID_ACCOUNT_NUMBER);
      done();
    });
  });

  it('should show success page on correct direct debit data and pay button click', async (done: DoneFn) => {
    await page.clickPayButton();
    await enterDirectDebitEftData();
    await page.clickPayButton();
    await simulateCommunication(flowControlSuccess);

    const [resultLabel, paymentNote, detailsText] = await Promise.all([
      page.getResultLabelElement(),
      page.getResultPaymentInfoElement(),
      page.getPaymentResultDetailsText(),
    ]);

    expect(detailsText).toEqual(
      "You've successfully authorized Direct Debit transactions for"
        + ' CAD 10.00 from your account ending ********8912',
    );

    await Promise.all([expectToContain(resultLabel, 'Payment Successful'), expectToContain(paymentNote, 'CAD 10.00')]);

    done();
  });

  it('should show failure page on correct direct debit data and pay button click', async (done: DoneFn) => {
    await page.clickPayButton();
    await enterDirectDebitEftData();
    await page.clickPayButton();

    await simulateCommunication(flowControlFailure);

    const [resultLabel, paymentMethodSelection] = await Promise.all([
      page.getResultLabelElement(),
      page.getPaymentMethodSelectionElement(),
    ]);

    await Promise.all([
      expectToContain(resultLabel, 'Something Went Wrong'),
      expectStyleIsOutOfScreen(paymentMethodSelection),
    ]);

    done();
  });

  it('should not navigate to eft account fields screen if billing address fields are not valid', async (done: DoneFn) => {
    configuration.message.options.billingAddress.street = '';
    await openCheckout(configuration);

    const [street, zip, city] = await Promise.all([
      page.getDirectDebitStreetElement(),
      page.getDirectDebitZipElement(),
      page.getDirectDebitCityElement(),
    ]);

    const [streetClass, zipClass, cityClass] = await Promise.all([
      street.getAttribute('class'),
      zip.getAttribute('class'),
      city.getAttribute('class'),
    ]);

    expect(streetClass).toContain('ng-invalid');
    expect(zipClass).toContain('ng-valid');
    expect(cityClass).toContain('ng-valid');

    await page.clickPayButton();

    expect((await page.getDirectDebitAccountNumberElement(false)).isPresent()).toBeFalsy();
    expect((await page.getDirectDebitInstitutionIdElement(false)).isPresent()).toBeFalsy();
    expect((await page.getDirectDebitTransitNumberElement(false)).isPresent()).toBeFalsy();
    done();
  });

  it('should not process with tokenization if eft account fields are not valid', async (done: DoneFn) => {
    await page.clickPayButton();

    const [accountNumber, institutionId, transitNumber] = await Promise.all([
      page.getDirectDebitAccountNumberElement(),
      page.getDirectDebitInstitutionIdElement(),
      page.getDirectDebitTransitNumberElement(),
    ]);

    const [accountNumberClass, institutionIdClass, transitNumberClass] = await Promise.all([
      accountNumber.getAttribute('class'),
      institutionId.getAttribute('class'),
      transitNumber.getAttribute('class'),
    ]);

    expect(accountNumberClass).toContain('ng-invalid');
    expect(institutionIdClass).toContain('ng-invalid');
    expect(transitNumberClass).toContain('ng-invalid');

    await page.clickPayButton();
    const modal: ElementFinder = await page.getModalElement();
    expect(await modal.getAttribute('class')).not.toMatch('pending');
    done();
  });

  it('should set account number as invalid field when error for invalid account number is return from BE', async (done: DoneFn) => {
    await page.clickPayButton();
    await enterDirectDebitEftData('211');
    await waitForClassToBePresent(
      await page.getDirectDebitAccountNumberElement(),
      'ng-valid',
      'Account number is not valid',
    );
    await page.clickPayButton();
    await waitForClassToBePresent(
      await page.getDirectDebitAccountNumberElement(),
      'ng-invalid',
      'Account number is not invalid',
    );
    done();
  });

  it(
    'should set city as invalid field and navigate to billing address screen when error for invalid city '
      + 'is return from BE',
    async (done: DoneFn) => {
      const directDebitCityElement: ElementFinder = await page.getDirectDebitCityElement();
      expect(await directDebitCityElement.getAttribute('class')).toContain('ng-valid');
      await page.clickPayButton();
      await enterDirectDebitEftData('311');
      await page.clickPayButton();

      await Promise.all([
        waitForPresence(directDebitCityElement, 'City element is not present', true),
        waitForClassToBePresent(directDebitCityElement, 'ng-invalid', 'City is not invalid'),
      ]);

      done();
    },
  );

  it(
    'should set city, zip, account number as invalid fields and navigate to billing address screen when error for '
      + 'invalid fields is return from BE',
    async (done: DoneFn) => {
      const [directDebitCityElement, directDebitZipElement] = await Promise.all([
        page.getDirectDebitCityElement(),
        page.getDirectDebitZipElement(),
      ]);

      const [directDebitCityElementClass, directDebitZipElementClass] = await Promise.all([
        directDebitCityElement.getAttribute('class'),
        directDebitZipElement.getAttribute('class'),
      ]);
      expect(directDebitCityElementClass).toContain('ng-valid');
      expect(directDebitZipElementClass).toContain('ng-valid');
      await page.clickPayButton();

      await enterDirectDebitEftData('411');
      await waitForClassToBePresent(
        await page.getDirectDebitAccountNumberElement(),
        'ng-valid',
        'Account number is not valid',
      );
      await page.clickPayButton();

      await Promise.all([
        waitForPresence(directDebitCityElement, 'City element is not present', true),
        waitForClassToBePresent(directDebitCityElement, 'ng-invalid', 'City is not invalid'),
        waitForClassToBePresent(directDebitZipElement, 'ng-invalid', 'Zip is not invalid'),
      ]);

      await directDebitZipElement.sendKeys('123');
      await directDebitCityElement.sendKeys('123');
      await page.clickPayButton();

      await waitForClassToBePresent(
        await page.getDirectDebitAccountNumberElement(),
        'ng-invalid',
        'Account number is not invalid',
      );
      done();
    },
  );

  it(
    'should set country field depending on the currency passed on the setup and disregard supplied billing address'
      + ' if country does not match the selected DD schemes',
    async (done: DoneFn) => {
      configuration.message.options.billingAddress.country = 'US';
      await openCheckout(configuration);

      const [country, street, city, zip] = await Promise.all([
        page.getDirectDebitCountryElement(),
        page.getDirectDebitStreetElement(),
        page.getDirectDebitCityElement(),
        page.getDirectDebitZipElement(),
      ]);

      const [countryValue, streetValue, cityValue, zipValue] = await Promise.all([
        country.getAttribute('value'),
        street.getAttribute('value'),
        city.getAttribute('value'),
        zip.getAttribute('value'),
      ]);

      expect(countryValue).toEqual('Canada');
      expect(streetValue).toEqual('');
      expect(cityValue).toEqual('');
      expect(zipValue).toEqual('');
      done();
    },
  );

  it('should contain all input fields for direct debit ach screen', async (done: DoneFn) => {
    await loadAchConfiguration();
    await page.clickPayButton();

    const [accountNumber, name, routingNumber, accountType] = await Promise.all([
      page.getDirectDebitAccountNumberElement(),
      page.getDirectDebitNameElement(),
      page.getDirectDebitRoutingNumberElement(),
      page.getDirectDebitAccountTypeElement(),
    ]);

    expect(accountNumber).toBeTruthy();
    expect(name).toBeTruthy();
    expect(routingNumber).toBeTruthy();
    expect(accountType).toBeTruthy();
    done();
  });

  it('should select first option from AccountType dropdown for direct debit ach screen', async (done: DoneFn) => {
    await loadAchConfiguration();
    await page.clickPayButton();
    await page.clickDirectDebitAccountTypeElement();
    await page.clickDirectDebitAccountTypeFirstOption();
    expect(await page.getAccountType()).toBe('Checking');
    done();
  });

  it('should not process with tokenization if ach account fields are not valid', async (done: DoneFn) => {
    await loadAchConfiguration();
    await page.clickPayButton();

    const accountNumber: ElementFinder = await page.getDirectDebitAccountNumberElement();
    await accountNumber.sendKeys('12');
    const routingNumber: ElementFinder = await page.getDirectDebitRoutingNumberElement();
    await routingNumber.sendKeys('12');

    expect(await accountNumber.getAttribute('class')).toContain('ng-invalid');
    expect(await accountNumber.getAttribute('class')).toContain('ng-invalid');

    await page.clickPayButton();

    const modal: ElementFinder = await page.getModalElement();
    expect(await modal.getAttribute('class')).not.toMatch('pending');
    done();
  });

  it('should set routing number as invalid field when error for invalid routing number is return from BE', async (done: DoneFn) => {
    await loadAchConfiguration();
    await page.clickPayButton();
    await page.clickDirectDebitAccountTypeElement();
    await page.clickDirectDebitAccountTypeFirstOption();
    await enterDirectDebitAchData('222222222');
    await waitForClassToBePresent(
      await page.getDirectDebitRoutingNumberElement(),
      'ng-valid',
      'Routing number is not valid',
    );
    await page.clickPayButton();
    await waitForClassToBePresent(
      await page.getDirectDebitRoutingNumberElement(),
      'ng-invalid',
      'Routing number is not invalid',
    );
    done();
  });

  it("[ACH] should set 'pending' class to modal and disable selection of input fields after pay button click", async (done: DoneFn) => {
    await loadAchConfiguration();
    await page.clickPayButton();

    await expectNotPending(
      page.getDirectDebitRoutingNumberElement,
      page.getDirectDebitAccountTypeElement,
      'readOnly',
      'disabled',
    );

    await enterDirectDebitAchData();
    await page.clickDirectDebitAccountTypeElement();
    await page.clickDirectDebitAccountTypeFirstOption();
    await page.clickPayButton();

    await expectPending(
      page.getDirectDebitRoutingNumberElement,
      page.getDirectDebitAccountTypeElement,
      'readOnly',
      'disabled',
    );

    done();
  });

  it('[ACH] should allow inserting text at beginning of holder name [PSP-8024]', async (done: DoneFn) => {
    await skipBrowsersNotSupportingSendKeys(async () => {
      await loadAchConfiguration();
      await page.clickPayButton();

      const startToken = '66KKaa';

      let name: ElementFinder = await page.getDirectDebitNameElement();
      await sendKeysHome(name, startToken);

      name = await page.getDirectDebitNameElement();
      const nameValue: string = await name.getAttribute('value');
      expect(nameValue).toEqual(`${startToken}John Smith`);
      done();
    });
  });

  it("[EFT] should set 'pending' class to modal and disable selection of input fields after pay button click", async (done: DoneFn) => {
    configuration.message.options.currency = 'CAD';
    configuration.message.options.billingAddress.country = 'CA';
    await openCheckout(configuration, true);
    await page.clickPayButton();
    await browser.sleep(100);

    const modal: ElementFinder = await page.getModalElement();
    expect(await modal.getAttribute('class')).not.toMatch('pending');

    await expectNotPending(
      page.getDirectDebitTransitNumberElement,
      page.getDirectDebitInstitutionIdElement,
      'readOnly',
      'readOnly',
    );

    await enterDirectDebitEftData();
    await page.clickPayButton();

    await expectPending(
      page.getDirectDebitTransitNumberElement,
      page.getDirectDebitInstitutionIdElement,
      'readOnly',
      'readOnly',
    );
    done();
  });

  it('should set aria labels', async (done: DoneFn) => {
    const [country, street, city, zipCode, orderTotal, paymentButton] = await Promise.all([
      page.getDirectDebitCountryContainerElement(),
      page.getDirectDebitStreetElement(),
      page.getDirectDebitCityElement(),
      page.getDirectDebitZipElement(),
      page.getOrderTotalElement(),
      page.getPaymentButton(),
    ]);

    const [
      countryTabIndex,
      countryAriaLabel,
      streetTabIndex,
      streetAriaLabel,
      cityDateTabIndex,
      cityDateAriaLabel,
      zipCodeTabIndex,
      zipCodeAriaLabel,
      orderTotalTabIndex,
      orderTotalAriaLabel,
      paymentButtonTabIndex,
      paymentButtonlAriaLabel,
    ] = await Promise.all([
      country.getAttribute('tabindex'),
      country.getAttribute('aria-label'),
      street.getAttribute('tabindex'),
      street.getAttribute('aria-label'),
      city.getAttribute('tabindex'),
      city.getAttribute('aria-label'),
      zipCode.getAttribute('tabindex'),
      zipCode.getAttribute('aria-label'),
      orderTotal.getAttribute('tabindex'),
      orderTotal.getAttribute('aria-label'),
      paymentButton.getAttribute('tabindex'),
      paymentButton.getAttribute('aria-label'),
    ]);

    expect(countryTabIndex).toEqual('4');
    expect(countryAriaLabel).toEqual('Country:Canada');
    expect(streetTabIndex).toEqual('5');
    expect(streetAriaLabel).toEqual('Address');
    expect(cityDateTabIndex).toEqual('6');
    expect(cityDateAriaLabel).toEqual('City');
    expect(zipCodeTabIndex).toEqual('7');
    expect(zipCodeAriaLabel).toEqual('ZIP Code');
    expect(orderTotalTabIndex).toEqual('32766');
    expect(orderTotalAriaLabel).toEqual('Order Total:CAD10.00');
    expect(paymentButtonTabIndex).toEqual('32767');
    expect(paymentButtonlAriaLabel).toEqual('NEXT: Account Details');
    done();
  });

  it('[EFT] should set aria labels', async (done: DoneFn) => {
    await page.clickPayButton();
    const [holderName, accountNumber, institutionId, transitNumber, orderTotal, paymentButton] = await Promise.all([
      page.getDirectDebitNameElement(),
      page.getDirectDebitAccountNumberElement(),
      page.getDirectDebitInstitutionIdElement(),
      page.getDirectDebitTransitNumberElement(),
      page.getOrderTotalElement(),
      page.getPaymentButton(),
    ]);

    const [
      holderNameTabIndex,
      holderNameAriaLabel,
      accountNumberTabIndex,
      accountNumberAriaLabel,
      institutionIdTabIndex,
      institutionIdAriaLabel,
      transitNumberDateTabIndex,
      transitNumberDateAriaLabel,
      orderTotalTabIndex,
      orderTotalAriaLabel,
      paymentButtonTabIndex,
      paymentButtonlAriaLabel,
    ] = await Promise.all([
      holderName.getAttribute('tabindex'),
      holderName.getAttribute('aria-label'),
      accountNumber.getAttribute('tabindex'),
      accountNumber.getAttribute('aria-label'),
      institutionId.getAttribute('tabindex'),
      institutionId.getAttribute('aria-label'),
      transitNumber.getAttribute('tabindex'),
      transitNumber.getAttribute('aria-label'),
      orderTotal.getAttribute('tabindex'),
      orderTotal.getAttribute('aria-label'),
      paymentButton.getAttribute('tabindex'),
      paymentButton.getAttribute('aria-label'),
    ]);

    expect(holderNameTabIndex).toEqual('4');
    expect(holderNameAriaLabel).toEqual('Account Holder Name');
    expect(accountNumberTabIndex).toEqual('5');
    expect(accountNumberAriaLabel).toEqual('Account Number');
    expect(institutionIdTabIndex).toEqual('7');
    expect(institutionIdAriaLabel).toEqual('Institution Id');
    expect(transitNumberDateTabIndex).toEqual('6');
    expect(transitNumberDateAriaLabel).toEqual('Transit Number');
    expect(orderTotalTabIndex).toEqual('32766');
    expect(orderTotalAriaLabel).toEqual('Order Total:CAD10.00');
    expect(paymentButtonTabIndex).toEqual('32767');
    expect(paymentButtonlAriaLabel).toEqual('Pay');
    done();
  });

  it('[ACH] should set aria labels', async (done: DoneFn) => {
    await loadAchConfiguration();
    await page.clickPayButton();
    const [holderName, accountNumber, routingNumber, accountType, orderTotal, paymentButton] = await Promise.all([
      page.getDirectDebitNameElement(),
      page.getDirectDebitAccountNumberElement(),
      page.getDirectDebitRoutingNumberElement(),
      page.getDirectDebitAccountTypeElement(),
      page.getOrderTotalElement(),
      page.getPaymentButton(),
    ]);

    const [
      holderNameTabIndex,
      holderNameAriaLabel,
      accountNumberTabIndex,
      accountNumberAriaLabel,
      routingNumberTabIndex,
      routingNumberAriaLabel,
      accountTypeDateTabIndex,
      accountTypeDateAriaLabel,
      orderTotalTabIndex,
      orderTotalAriaLabel,
      paymentButtonTabIndex,
      paymentButtonlAriaLabel,
    ] = await Promise.all([
      holderName.getAttribute('tabindex'),
      holderName.getAttribute('aria-label'),
      accountNumber.getAttribute('tabindex'),
      accountNumber.getAttribute('aria-label'),
      routingNumber.getAttribute('tabindex'),
      routingNumber.getAttribute('aria-label'),
      accountType.getAttribute('tabindex'),
      accountType.getAttribute('aria-label'),
      orderTotal.getAttribute('tabindex'),
      orderTotal.getAttribute('aria-label'),
      paymentButton.getAttribute('tabindex'),
      paymentButton.getAttribute('aria-label'),
    ]);

    expect(holderNameTabIndex).toEqual('4');
    expect(holderNameAriaLabel).toEqual('Account Holder Name');
    expect(accountNumberTabIndex).toEqual('5');
    expect(accountNumberAriaLabel).toEqual('Account Number');
    expect(routingNumberTabIndex).toEqual('6');
    expect(routingNumberAriaLabel).toEqual('Routing Number');
    expect(accountTypeDateTabIndex).toEqual('7');
    expect(accountTypeDateAriaLabel).toEqual('Account Type');
    expect(orderTotalTabIndex).toEqual('32766');
    expect(orderTotalAriaLabel).toEqual('Order Total:$10.00');
    expect(paymentButtonTabIndex).toEqual('32767');
    expect(paymentButtonlAriaLabel).toEqual('Pay');
    done();
  });

  async function enterDirectDebitEftData(institutionId = '111'): Promise<void> {
    await page.accountNumber(VALID_ACCOUNT_NUMBER);
    await page.institutionId(institutionId);
    await page.transitNumber('54236');
  }

  async function enterDirectDebitAchData(routingNumber = '111111111'): Promise<void> {
    await page.accountNumber(VALID_ACCOUNT_NUMBER);
    await page.routingNumber(routingNumber);
  }

  async function waitForClassToBePresent(
    element: ElementFinder,
    className: string,
    message: string,
  ): promise.Promise<boolean> {
    await waitForPresence(element, message);
    const value: string = await element.getAttribute('class');
    return value.indexOf(className) !== -1;
  }

  async function loadAchConfiguration(): Promise<void> {
    configuration.message.options.currency = 'USD';
    configuration.message.options.billingAddress.country = 'US';
    await openCheckout(configuration, true);
  }

  async function skipBrowsersNotSupportingSendKeys(runTest: () => void): Promise<void> {
    const capabilities: Capabilities = await browser.getCapabilities();
    const browserName: string = capabilities.get('browserName');
    const browserVersion: string = capabilities.get('version');
    console.info(browserName);
    console.info(browserVersion);

    if (supportedBrowser(browserName.toLowerCase())) {
      runTest();
    }
  }

  function supportedBrowser(browserName: string): boolean {
    return browserName !== 'safari';
  }

  async function sendKeysHome(elementFinder: ElementFinder, text: string): Promise<void> {
    try {
      await waitForPresence(elementFinder, 'Could not find element to send Key.');
      await browser
        .actions()
        .mouseMove(elementFinder)
        .perform();
      await browser
        .actions()
        .click()
        .perform();
      return browser
        .actions()
        .sendKeys(protractor.Key.HOME, text)
        .perform();
    } catch (e) {
      fail(`Error while sending keys: ${text} in element.`);
    }
  }

  async function expectNotPending(
    selectionF1: Function,
    selectionF2: Function,
    attributeValue1: string,
    attributeValue2: string,
  ): Promise<void> {
    const [modalElement, name, accountNumber, element1, element2] = await Promise.all([
      page.getModalElement(),
      page.getDirectDebitNameElement(),
      page.getDirectDebitAccountNumberElement(),
      selectionF1(),
      selectionF2(),
    ]);

    const [
      modalElementClass,
      element1Attribute,
      element2Attribute,
      nameReadOnly,
      accountNumberReadOnly,
      element1TabIndex,
      element2TabIndex,
      nameTabIndex,
      accountNumberTabIndex,
    ] = await Promise.all([
      modalElement.getAttribute('class'),
      element1.getAttribute(attributeValue1),
      element2.getAttribute(attributeValue2),
      name.getAttribute('readOnly'),
      accountNumber.getAttribute('readOnly'),
      element1.getAttribute('tabIndex'),
      element2.getAttribute('tabIndex'),
      name.getAttribute('tabIndex'),
      accountNumber.getAttribute('tabIndex'),
    ]);

    expect(modalElementClass).not.toMatch('pending');
    expect(element1Attribute).not.toEqual('true');
    expect(element2Attribute).not.toEqual('true');
    expect(nameReadOnly).not.toEqual('true');
    expect(accountNumberReadOnly).not.toEqual('true');
    expect(element1TabIndex).not.toEqual('-1');
    expect(element2TabIndex).not.toEqual('-1');
    expect(nameTabIndex).not.toEqual('-1');
    expect(accountNumberTabIndex).not.toEqual('-1');
  }

  async function expectPending(
    selectionF1: Function,
    selectionF2: Function,
    attributeValue1: string,
    attributeValue2: string,
  ): Promise<void> {
    const [modalElement, name, accountNumber, element1, element2] = await Promise.all([
      page.getModalElement(),
      page.getDirectDebitNameElement(),
      page.getDirectDebitAccountNumberElement(),
      selectionF1(),
      selectionF2(),
    ]);

    const [
      modalElementClass,
      element1Attribute,
      element2Attribute,
      nameReadOnly,
      accountNumberReadOnly,
      element1TabIndex,
      element2TabIndex,
      nameTabIndex,
      accountNumberTabIndex,
    ] = await Promise.all([
      modalElement.getAttribute('class'),
      element1.getAttribute(attributeValue1),
      element2.getAttribute(attributeValue2),
      name.getAttribute('readOnly'),
      accountNumber.getAttribute('readOnly'),
      element1.getAttribute('tabIndex'),
      element2.getAttribute('tabIndex'),
      name.getAttribute('tabIndex'),
      accountNumber.getAttribute('tabIndex'),
    ]);
    expect(modalElementClass).toMatch('pending');
    expect(element1Attribute);
    expect(element2Attribute);
    expect(nameReadOnly);
    expect(accountNumberReadOnly);
    expect(element1TabIndex).toEqual('-1');
    expect(element2TabIndex).toEqual('-1');
    expect(nameTabIndex).toEqual('-1');
    expect(accountNumberTabIndex).toEqual('-1');
  }
});

import { getLogger } from 'log4js';
import { PaysafeCheckoutPage } from './app.po';
import {
  browser, by, Capabilities, element, ElementFinder, promise, protractor,
} from 'protractor';

export const START_OPTIONS_ID = 'start-options';
export const CHALLENGE_OPTIONS_ID = 'challenge-options';

/* eslint-disable no-alert, no-console */
console.debug = async (str: string): Promise<void> => {
  const caps: Capabilities = await browser.getCapabilities();
  const loggerName: string = caps.get('browserName').toLowerCase();
  getLogger(loggerName).debug(str);
};

const originalLog: Function = console.log;
console.log = async (str: string): Promise<void> => {
  const caps: Capabilities = await browser.getCapabilities();
  const loggerName: string = caps.get('browserName').toLowerCase();
  getLogger(loggerName).info(str);
  originalLog(str);
};

const originalError: Function = console.log;
console.error = async (str: string): Promise<void> => {
  const caps: Capabilities = await browser.getCapabilities();
  const loggerName: string = caps.get('browserName').toLowerCase();
  getLogger(loggerName).error(str);
  originalError(str);
};

let uuid: string;
beforeEach(async (done: DoneFn) => {
  const session: string = (await browser.getSession()).getId();
  uuid = generateGUID();
  const browserName: string = (await browser.getCapabilities()).get('browserName');
  console.debug(`Started test: ${uuid} Session id: ${session} on browser: ${browserName}`);
  done();
});

afterEach(async (done: DoneFn) => {
  const session: string = (await browser.getSession()).getId();
  console.debug(`Finished test: ${uuid} from session: ${session}.`);
  done();
});

export async function openCheckout(checkoutConfiguration: any, shouldWaitForTabs = true): Promise<PaysafeCheckoutPage> {
  const paysafeCheckoutPage: PaysafeCheckoutPage = new PaysafeCheckoutPage();
  await paysafeCheckoutPage.navigateTo();
  await simulateCommunication(checkoutConfiguration);
  if (shouldWaitForTabs) {
    console.debug('Searching for first selection tab...');
    await paysafeCheckoutPage.getFirstSelectionTabElement();
  }
  console.debug('Checkout app is loaded...');

  await createTestId(uuid);
  return paysafeCheckoutPage;
}

export function simulateCommunication(message: any): promise.Promise<void> {
  console.debug(`Simulating communication: ${JSON.stringify(message)}..`);
  return browser.executeScript(`window.postMessage('${JSON.stringify(message)}', '*');`);
}

export function expectToContain(elem: ElementFinder, text: string): promise.Promise<void> {
  console.debug(`Expect to contain: ${text}`);
  return browser.wait(
    protractor.ExpectedConditions.textToBePresentInElement(elem, text),
    1500,
    `Element does not contain text: "${text}"`,
  );
}

export async function waitToBeClickable(elem: ElementFinder): promise.Promise<void> {
  const elementId: string = elem ? await elem.getId() : 'undefined';
  await waitForPresence(elem, `Element is not present: ${elementId}`);
  try {
    return browser.wait(
      protractor.ExpectedConditions.elementToBeClickable(elem),
      1500,
      `Element is not clickable: ${elementId}`,
    );
  } catch (e) {
    throw new Error(`Element is not clickable: ${elementId}`);
  }
}

export async function waitForPresence(
  elem: ElementFinder,
  errorMessage: string,
  isVisible?: boolean,
): promise.Promise<ElementFinder> {
  try {
    if (isVisible) {
      await browser.wait(protractor.ExpectedConditions.visibilityOf(elem), 2500, `${errorMessage} Or not visible.`);
      return elem;
    }
    await browser.wait(protractor.ExpectedConditions.presenceOf(elem), 2500, errorMessage);
    return elem;
  } catch (e) {
    throw errorMessage;
  }
}

export async function expectOneBrowserTab(): promise.Promise<void> {
  console.debug('Expecting one browser tab');
  const handles: string[] = await browser.getAllWindowHandles();
  if (handles && Object.prototype.toString.call(handles) === '[object Array]') {
    expect(handles.length).toBe(1);
  }
}

export async function expectStyleIsOutOfScreen(elem: ElementFinder): Promise<void> {
  console.debug('Expecting element style to be out of the screen');
  browser.sleep(300); // Wait for payment methods section move animation to complete
  const width: string = await elem.getCssValue('width');
  const left: string = await elem.getCssValue('left');
  expect(left).toBe(`-${width}`);
}

export async function enterCardData(
  checkoutPage: PaysafeCheckoutPage,
  cardNumber: string,
  cvv = '111',
  expiryDate: string = getValidDate(),
): Promise<void> {
  try {
    await checkoutPage.cardNumber(cardNumber);
    await checkoutPage.expiryDate(expiryDate);
    return checkoutPage.cvv(cvv);
  } catch (e) {
    throw new Error('Could not fill card data.');
  }
}

export function createElementOnMessageEvent(): promise.Promise<any> {
  return browser.executeScript(addOnMessageListener);
}

export function mockThreeDSecureUtilStart(err?: any): promise.Promise<any> {
  console.debug('Creating threeDSecure util start div');
  return browser.executeScript(
    (deviceFingerprinting: string, divId: string, error: any): void => {
      const div: HTMLDivElement = document.createElement('div');
      document.body.appendChild(div);
      div.id = divId;

      (window as any).paysafe.threedsecure.start = (apiKey: string, options: any, callback: Function): void => {
        if (error) {
          div.innerText = JSON.stringify(error, Object.keys(error).sort());
          callback(null, error);
        } else {
          div.innerText = JSON.stringify({
            apiKey,
            options,
          });
          callback(deviceFingerprinting);
        }
      };
    },
    'DEVICE_FINGERPRINTING_ID',
    START_OPTIONS_ID,
    err,
  );
}

export function mockThreeDSecureUtilChallenge(err?: any): promise.Promise<any> {
  console.debug('Creating threeDSecure util challenge div');
  return browser.executeScript(
    (authentication: string, divId: string, error?: any): void => {
      const div: HTMLDivElement = document.createElement('div');
      document.body.appendChild(div);
      div.id = divId;

      (window as any).paysafe.threedsecure.challenge = (apiKey: string, options: any, callback: Function): void => {
        if (error) {
          div.innerText = JSON.stringify(error, Object.keys(error).sort());
          callback(null, error);
        } else {
          div.innerText = JSON.stringify({
            apiKey,
            options,
          });
          callback(authentication);
        }
      };
    },
    'AUTHENTICATION_ID',
    CHALLENGE_OPTIONS_ID,
    err,
  );
}

export function getValidDate(): string {
  const currentDate: Date = new Date();
  const nextMonth = `0${new Date().getMonth() + 1}`;
  return `${nextMonth.substr(nextMonth.length - 2)} ${(currentDate.getFullYear() + 1) % 1000}`;
}

export async function waitForAngular(): promise.Promise<boolean> {
  return browser.waitForAngularEnabled(false);
}

export async function getElementById(id: string): Promise<ElementFinder> {
  console.debug(`Searching for element with id: ${id}`);
  const foundElement: ElementFinder = element(by.id(id));
  await waitForPresence(foundElement, `${id} element is not present.`);
  return foundElement;
}

export function getEnvironmentPath(): string {
  const url: string = browser.baseUrl;
  return url.replace('4000', '3000');
}

function addOnMessageListener(): void {
  window.addEventListener('message', (ev: any): void => {
    if (JSON.parse(ev.data).event === 'TokenizationResult') {
      let div: HTMLElement = document.getElementById('payment-token');
      if (div) {
        div.innerText = ev.data;
      } else {
        div = document.createElement('div');
        div.id = 'payment-token';
        div.innerText = ev.data;
        document.body.appendChild(div);
      }
    }
  });
}

function createTestId(specId: string): promise.Promise<string> {
  return browser.executeScript((id: string) => {
    const div: HTMLDivElement = document.createElement('div');
    div.id = 'specId';
    div.innerText = `Spec id: ${id}`;
    div.style.position = 'absolute';
    div.style.top = '0';
    div.style.left = '0';
    div.style.right = '0';
    div.style.zIndex = '1000';
    div.style.backgroundColor = 'green';
    div.style.color = 'white';
    div.style.pointerEvents = 'none';
    document.body.appendChild(div);
  }, specId);
}

function generateGUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c: any): string => {
    const r: number = (Math.random() * 16) | 0;
    const v: number = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

import { MiddlewareResults } from '../api-component-util/middleware-results';
import {
  createContainer,
  deleteAll,
  dispatchBackspace,
  dispatchEvent,
  enterInputValue,
  getContainerBySelector,
  getContainerHiddenInput,
  getContainerInput,
  getContainerSpan,
  getElementStyle,
  removeContainers,
} from '../api-component-util/test-util';
import { extractRequests, startTracking } from '../api-component-util/middleware-utils';

declare let paysafe: any;

const API_KEY
  = 'aWRfMTAwMzU3NjY1MF9jdXN0b21lclByb2ZpbGU6Qi1xYTItMC01ODE4YzdkYy0wLTMwMmMwMjE0MmE1NWI5MzlhNz'
  + 'Q4MWQ3NDZlZjI1Y2ZmOWRlZDRjY2FhMTJkYzljZTAyMTQxM2M5ZjEwN2FkNDM0NWU3Y2E4NjUyOGQ3M2RkNGUwOWVlM2M4YjRh';
const FONT_FAMILY = 'robotoregular, Arial, sans-serif';
const FONT_WEIGHT = 'bold';
const FONT_SIZE = '24px';
const BLUE_COLOR = 'rgb(0,0,255)';
const GREEN_COLOR = 'rgb(0,128,0)';
const RED_COLOR = 'rgb(255,0,0)';
const LETTER_SPACING = '3px';
const TEXT_DECORATION = 'underline';
const TEXT_ALIGN = 'left';

const EXPECTED_FONT_FAMILIES = [FONT_FAMILY, 'robotoregular,Arial,sans-serif'];
const EXPECTED_FONT_WEIGHTS = [FONT_WEIGHT, 700, '700'];

let cardNumber: HTMLDivElement;
let cvv: HTMLDivElement;
let expiryDate: HTMLDivElement;
let expiryMonth: HTMLDivElement;
let expiryYear: HTMLDivElement;

const EXPECTED_ERROR = {
  type: 'error',
  clientInfo: {
    apiKey: 'test',
  },
  payload: {
    message: 'Card validation patterns not found!',
  },
};

describe('[Component Test] Setup.', () => {
  it('should have defined paysafe global object', () => {
    expect(paysafe).toBeDefined('paysafe');
    expect((window as any).paysafe).toBeDefined('window.paysafe');
  });

  it('should throw error if no fields found', (done: DoneFn) => {
    const returnValue = paysafe.fields.setup(API_KEY, (instance: any, error: any) => {
      expect(error).toBeDefined();
      if (error) {
        expect(error.code).toBeDefined();
        expect(error.displayMessage).toBeDefined();
        expect(error.detailedMessage).toBeDefined();
        expect(error.correlationId).toBeDefined();
      }
      expect(instance).toBeNull();
      setTimeout(done, 1);
    });

    expect(returnValue).toBeUndefined();
  });

  describe('initialization.', () => {
    beforeEach(() => {
      cardNumber = createContainer('paysafe', 'card-number');
      cvv = createContainer('paysafe', 'cvv');
      expiryDate = createContainer('paysafe', 'expiry-date');
    });

    afterEach(() => {
      removeContainers();
    });

    // Examines that the failure of window cached resource will send a error event to the backend, which
    // doesn't work in combination with the other tests and results in this test to be skipped (used manually).
    xit('should log error if credit card patterns fail to load', (done: DoneFn) => {
      startTracking(() => {
        paysafe.fields.setup(
          API_KEY,
          {
            environment: {
              url: window.location.origin,
              assetsUrl: `${window.location.origin}/no-credit-cards`,
            },
          },
          () => {
            extractRequests((results: MiddlewareResults) => {
              const errorLog = results.extractByPayload(['0', 'type'], 'error')[0];
              expect(errorLog.clientInfo.correlationId).toBeDefined('instance ID is not defined');
              delete errorLog.clientInfo.correlationId;
              expect(errorLog.clientInfo.version).toBeDefined('version is not defined');
              delete errorLog.clientInfo.version;
              expect(errorLog).toEqual(EXPECTED_ERROR);
              setTimeout(done, 1);
            });
          },
        );
      });
    });

    it('should set placeholders and titles on the iframes if both placeholders and accessibilityLabel are specified', (done: DoneFn) => {
      paysafe.fields.setup(
        API_KEY,
        {
          fields: {
            cardNumber: {
              selector: '[paysafe=card-number]',
              placeholder: 'PH CN',
              accessibilityLabel: 'Card number',
            },
            cvv: {
              selector: '[paysafe=cvv]',
              placeholder: 'PH CVV',
              accessibilityLabel: 'Cvv',
            },
            expiryDate: {
              selector: '[paysafe=expiry-date]',
              placeholder: 'PH ED',
              accessibilityLabel: 'Expiry date',
            },
          },
        },
        (instance: any, error: any) => {
          expect(error).toBeNull();
          expectIframeField(cardNumber, 'PH CN', 'Card number');
          expectIframeField(cvv, 'PH CVV', 'Cvv');
          expectIframeField(expiryDate, 'PH ED', 'Expiry date');
          setTimeout(done, 1);
        },
      );
    });

    it('should set placeholders and titles on the iframes if only placeholders are specified', (done: DoneFn) => {
      expiryYear = createContainer('paysafe', 'expiry-year');
      expiryMonth = createContainer('paysafe', 'expiry-month');
      paysafe.fields.setup(
        API_KEY,
        {
          fields: {
            cardNumber: {
              selector: '[paysafe=card-number]',
              placeholder: 'PH CN',
            },
            cvv: {
              selector: '[paysafe=cvv]',
              placeholder: 'PH CVV',
            },
            expiryMonth: {
              selector: '[paysafe=expiry-month]',
              placeholder: 'PH EM',
            },
            expiryYear: {
              selector: '[paysafe=expiry-year]',
              placeholder: 'PH EY',
            },
          },
        },
        (instance: any, error: any) => {
          expect(error).toBeNull();
          expectIframeField(cardNumber, 'PH CN', 'PH CN');
          expectIframeField(cvv, 'PH CVV', 'PH CVV');
          expectIframeField(expiryMonth, 'PH EM', 'PH EM');
          expectIframeField(expiryYear, 'PH EY', 'PH EY');
          setTimeout(done, 1);
        },
      );
    });

    it('should set titles on the iframes if only accessibilityLabels are specified', (done: DoneFn) => {
      expiryYear = createContainer('paysafe', 'expiry-year');
      expiryMonth = createContainer('paysafe', 'expiry-month');
      paysafe.fields.setup(
        API_KEY,
        {
          fields: {
            cardNumber: {
              selector: '[paysafe=card-number]',
              accessibilityLabel: 'Card Number',
            },
            cvv: {
              selector: '[paysafe=cvv]',
              accessibilityLabel: 'Cvv',
            },
            expiryMonth: {
              selector: '[paysafe=expiry-month]',
              accessibilityLabel: 'Expiry month',
            },
            expiryYear: {
              selector: '[paysafe=expiry-year]',
              accessibilityLabel: 'Expiry year',
            },
          },
        },
        (instance: any, error: any) => {
          expect(error).toBeNull();
          expectIframeField(cardNumber, '', 'Card Number');
          expectIframeField(cvv, '', 'Cvv');
          expectIframeField(expiryMonth, '', 'Expiry month');
          expectIframeField(expiryYear, '', 'Expiry year');
          setTimeout(done, 1);
        },
      );
    });

    it('should set placeholders and titles on the iframes if neither placeholders nor accessibilityLabel are specified', (done: DoneFn) => {
      paysafe.fields.setup(
        API_KEY,
        {
          fields: {
            cardNumber: {
              selector: '[paysafe=card-number]',
            },
            cvv: {
              selector: '[paysafe=cvv]',
            },
            expiryDate: {
              selector: '[paysafe=expiry-date]',
            },
          },
        },
        (instance: any, error: any) => {
          expect(error).toBeNull();
          expectIframeField(cardNumber, '', 'Card number');
          expectIframeField(cvv, '', 'CVV');
          expectIframeField(expiryDate, '', 'Card expiry date');
          setTimeout(done, 1);
        },
      );
    });

    it('should send conversion log for successfull initialization', (done: DoneFn) => {
      startTracking(() => {
        paysafe.fields.setup(API_KEY, () => {
          extractRequests((results: MiddlewareResults) => {
            const logMessage = results.extractByPayload(['0', 'payload', 'message'], 'All fields initialized.')[0];
            expect(logMessage.type).toEqual('conversion');
            expect(logMessage.clientInfo.correlationId).toBeDefined();
            expect(logMessage.clientInfo.version).toBeDefined();
            expect(logMessage.payload.message).toEqual('All fields initialized.');
            setTimeout(done, 1);
          });
        });
      });
    });

    function expectIframeField(
      field: HTMLDivElement,
      placeholder: string,
      accessibilityLabel: string,
    ): void {
      expect(field.getElementsByTagName('iframe')[0].title).toEqual('secured');
      expect(getContainerInput(field).placeholder).toEqual(placeholder);
      expect(getContainerInput(field).getAttribute('aria-labelledby')).toEqual('aria-labelledby');
      expect(getContainerSpan(field).id).toEqual('aria-labelledby');
      expect(getContainerSpan(field).style.display).toEqual('none');
      expect(getContainerSpan(field).innerText).toEqual(accessibilityLabel);
    }
  });

  describe('with expiry date.', () => {
    beforeAll((done: DoneFn) => {
      cardNumber = createContainer('id', 'cardNumber');
      cvv = createContainer('id', 'cvv');
      expiryDate = createContainer('id', 'expiryDate');
      expiryMonth = createContainer('id', 'dummy');
      expiryYear = createContainer('id', 'dummy');

      paysafe.fields.setup(
        API_KEY,
        {
          fields: {
            cardNumber: { selector: '#cardNumber' },
            cvv: { selector: '#cvv' },
            expiryDate: { selector: '#expiryDate' },
          },
          style: {
            input: {
              'font-family': FONT_FAMILY,
              'font-weight': FONT_WEIGHT,
              'font-size': FONT_SIZE,
            },
            '.valid': {
              color: BLUE_COLOR,
            },
            '.invalid': {
              color: RED_COLOR,
            },
          },
        },
        (instance: any, error: any) => {
          expect(instance).not.toBeNull();
          expect(error).toBeNull();
          setTimeout(done, 100);
        },
      );
    });

    afterAll(() => {
      removeContainers(cardNumber, cvv, expiryDate, expiryMonth, expiryYear);
    });

    it('should populate containers expiry date and invoke callback with instance', () => {
      expect(cardNumber.getElementsByTagName('iframe').length).toEqual(1, 'incorrect number of card number iframes');
      expect(cvv.getElementsByTagName('iframe').length).toEqual(1, 'incorrect number of cvv iframes');
      expect(expiryDate.getElementsByTagName('iframe').length).toEqual(1, 'incorrect number of expiry date iframes');
      expect(expiryMonth.getElementsByTagName('iframe').length).toEqual(0, 'incorrect number of expiry month iframes');
      expect(expiryYear.getElementsByTagName('iframe').length).toEqual(0, 'incorrect number of expiry year iframes');
    });

    it('should apply styles to card number', () => {
      const cardNumberInput = getContainerInput(cardNumber);
      const cardNumberStyles = getElementStyle(cardNumberInput);

      expect(EXPECTED_FONT_FAMILIES).toContain(cardNumberStyles.fontFamily);
      expect(EXPECTED_FONT_WEIGHTS).toContain(cardNumberStyles.fontWeight);
      expect(cardNumberStyles.fontSize).toBe(FONT_SIZE);
    });

    it('should apply styles to expiry date', () => {
      const expiryDateInput = getContainerInput(expiryDate);
      const expiryDateStyles = getElementStyle(expiryDateInput);

      expect(EXPECTED_FONT_FAMILIES).toContain(expiryDateStyles.fontFamily);
      expect(EXPECTED_FONT_WEIGHTS).toContain(expiryDateStyles.fontWeight);
      expect(expiryDateStyles.fontSize).toBe(FONT_SIZE);
    });

    it('should apply styles to cvv', () => {
      const cvvInput = getContainerInput(cvv);
      const cvvStyles = getElementStyle(cvvInput);

      expect(EXPECTED_FONT_FAMILIES).toContain(cvvStyles.fontFamily);
      expect(EXPECTED_FONT_WEIGHTS).toContain(cvvStyles.fontWeight);
      expect(cvvStyles.fontSize).toBe(FONT_SIZE);
    });

    [
      { containerId: 'cardNumber', id: 'card-number' },
      { containerId: 'cvv', id: 'cvv' },
      { containerId: 'expiryDate', id: 'expiry-date' },
    ].forEach((container) => {
      it(`should apply id on field input ${container.id}`, () => {
        const element = document.getElementById(container.containerId) as HTMLDivElement;
        const containerInput = getContainerInput(element);
        expect(containerInput.getAttribute('id')).toBe(container.id);
      });
    });

    [
      { containerId: 'cardNumber', className: 'valid', value: '4111111111111111' },
      { containerId: 'cvv', className: 'invalid', value: '11' },
      { containerId: 'expiryDate', className: 'valid', value: '1030' },
    ].forEach((container) => {
      it(`should apply class: ${container.className} on field: ${container.containerId}`, () => {
        const element = document.getElementById(container.containerId) as HTMLDivElement;
        const containerInput = getContainerInput(element);
        enterInputValue(containerInput, container.value);
        expect(containerInput.getAttribute('class')).toBe(container.className);
        deleteAll(containerInput);
      });
    });

    [
      { className: 'valid', value: '4111111111111111', color: BLUE_COLOR },
      { className: 'invalid', value: '41111', color: RED_COLOR },
    ].forEach((context) => {
      it(`should apply style to card number with class ${context.className}`, (done: DoneFn) => {
        const cardNumberInput = getContainerInput(cardNumber);
        enterInputValue(cardNumberInput, context.value);
        dispatchEvent(getContainerInput(cvv), 'focus');
        const cardNumberStyles = getElementStyle(cardNumberInput);
        expect(cardNumberStyles.color.replace(/\s/g, '')).toBe(context.color);
        deleteAll(cardNumberInput);
        done();
      });
    });

    it('should set correct autocomplete attribute to all fields', () => {
      expect(getContainerInput(cardNumber).getAttribute('autocomplete')).toBe('cc-number');
      expect(getContainerHiddenInput(cardNumber).getAttribute('autocomplete')).toBe('cc-exp');

      expect(getContainerInput(expiryDate).getAttribute('autocomplete')).toBe('cc-exp');
      expect(getContainerHiddenInput(expiryDate).getAttribute('autocomplete')).toBe('cc-number');

      expect(getContainerInput(cvv).getAttribute('autocomplete')).toBe('off');
      expect(getContainerHiddenInput(cvv).getAttribute('autocomplete')).toBe('off');
    });
  });

  describe('with expiry month and expiry year.', () => {
    beforeAll((done: DoneFn) => {
      cardNumber = createContainer('paysafe', 'card-number');
      cvv = createContainer('paysafe', 'cvv');
      expiryYear = createContainer('paysafe', 'expiry-year');
      expiryMonth = createContainer('paysafe', 'expiry-month');

      paysafe.fields.setup(
        API_KEY,
        {
          style: {
            input: {
              'font-family': FONT_FAMILY,
              'font-weight': FONT_WEIGHT,
              'font-size': FONT_SIZE,
            },
            '#card-number': {
              color: GREEN_COLOR,
            },
            '#cvv': {
              'text-align': TEXT_ALIGN,
            },
            '#expiry-year': {
              'text-decoration': TEXT_DECORATION,
            },
            '#expiry-month': {
              'letter-spacing': LETTER_SPACING,
            },
          },
        },
        (instance: any, error: any) => {
          expect(instance).not.toBeNull();
          expect(error).toBeNull();
          setTimeout(done, 100);
        },
      );
    });

    afterAll(() => {
      removeContainers(cardNumber, cvv, expiryYear, expiryMonth);
    });

    it('should populate containers expiry month and year', () => {
      expect(cardNumber.getElementsByTagName('iframe').length).toEqual(1, 'incorrect number of card number iframes');
      expect(cvv.getElementsByTagName('iframe').length).toEqual(1, 'incorrect number of cvv iframes');
      expect(expiryMonth.getElementsByTagName('iframe').length).toEqual(1, 'incorrect number of expiry month iframes');
      expect(expiryYear.getElementsByTagName('iframe').length).toEqual(1, 'incorrect number of expiry year iframes');
    });

    it('should apply styles to card number', () => {
      const cardNumberInput = getContainerInput(cardNumber);
      const cardNumberStyles = getElementStyle(cardNumberInput);

      expect(EXPECTED_FONT_FAMILIES).toContain(cardNumberStyles.fontFamily);
      expect(EXPECTED_FONT_WEIGHTS).toContain(cardNumberStyles.fontWeight);
      expect(cardNumberStyles.fontSize).toBe(FONT_SIZE);
    });

    it('should apply styles to cvv', () => {
      const cvvInput = getContainerInput(cvv);
      const cvvStyles = getElementStyle(cvvInput);

      expect(EXPECTED_FONT_FAMILIES).toContain(cvvStyles.fontFamily);
      expect(EXPECTED_FONT_WEIGHTS).toContain(cvvStyles.fontWeight);
      expect(cvvStyles.fontSize).toBe(FONT_SIZE);
    });

    it('should apply styles to expiry month', () => {
      const expiryMonthInput = getContainerInput(expiryMonth);
      const expiryMonthStyles = getElementStyle(expiryMonthInput);

      expect(EXPECTED_FONT_FAMILIES).toContain(expiryMonthStyles.fontFamily);
      expect(EXPECTED_FONT_WEIGHTS).toContain(expiryMonthStyles.fontWeight);
      expect(expiryMonthStyles.fontSize).toBe(FONT_SIZE);
    });

    it('should apply styles to expiry year', () => {
      const expiryYearInput = getContainerInput(expiryYear);
      const expiryYearStyles = getElementStyle(expiryYearInput);

      expect(EXPECTED_FONT_FAMILIES).toContain(expiryYearStyles.fontFamily);
      expect(EXPECTED_FONT_WEIGHTS).toContain(expiryYearStyles.fontWeight);
      expect(expiryYearStyles.fontSize).toBe(FONT_SIZE);
    });

    [
      { selector: '[paysafe="expiry-month"]', id: 'expiry-month' },
      { selector: '[paysafe="expiry-year"]', id: 'expiry-year' },
    ].forEach((container) => {
      it(`should apply id to field input ${container.id}`, () => {
        const element = document.querySelector(container.selector) as HTMLDivElement;
        const containerInput = getContainerInput(element);
        expect(containerInput.getAttribute('id')).toBe(container.id);
      });
    });

    it('should apply style to field input with id card-number', () => {
      const cardNumberInput = getContainerInput(cardNumber);
      const cardNumberStyles = getElementStyle(cardNumberInput);
      expect(cardNumberStyles.color.replace(/\s/g, '')).toBe(GREEN_COLOR);
    });

    it('should apply style to field input with id cvv', () => {
      const cvvInput = getContainerInput(cvv);
      const cvvStyles = getElementStyle(cvvInput);
      expect(cvvStyles.textAlign).toBe(TEXT_ALIGN);
    });

    it('should apply style to field input with id expiry-year', () => {
      const expiryYearInput = getContainerInput(expiryYear);
      const expiryYearStyles = getElementStyle(expiryYearInput);
      expect(expiryYearStyles.textDecoration).toContain(TEXT_DECORATION);
    });

    it('should apply style to field input with id expiry-month', () => {
      const expiryMonthInput = getContainerInput(expiryMonth);
      const expiryMonthStyles = getElementStyle(expiryMonthInput);
      expect(expiryMonthStyles.letterSpacing).toBe(LETTER_SPACING);
    });

    it('should set correct autocomplete attribute to all fields', () => {
      expect(getContainerInput(cardNumber).getAttribute('autocomplete')).toBe('cc-number');
      expect(getContainerHiddenInput(cardNumber).getAttribute('autocomplete')).toBe('cc-exp');

      expect(getContainerInput(expiryMonth).getAttribute('autocomplete')).toBe('cc-exp-month');
      expect(getContainerHiddenInput(expiryMonth).getAttribute('autocomplete')).toBe('cc-exp-year');

      expect(getContainerInput(expiryYear).getAttribute('autocomplete')).toBe('cc-exp-year');
      expect(getContainerHiddenInput(expiryYear).getAttribute('autocomplete')).toBe('cc-exp-month');

      expect(getContainerInput(cvv).getAttribute('autocomplete')).toBe('off');
      expect(getContainerHiddenInput(cvv).getAttribute('autocomplete')).toBe('off');
    });
  });

  describe('separator should be.', () => {
    beforeEach((done: DoneFn) => {
      cardNumber = createContainer('class', 'card-number');
      cvv = createContainer('class', 'cvv');
      expiryDate = createContainer('class', 'expiry-date');

      paysafe.fields.setup(
        API_KEY,
        {
          environment: {
            url: window.location.origin,
            assetsUrl: window.location.origin,
          },
          fields: {
            cardNumber: {
              selector: '.card-number',
              separator: '-',
            },
            cvv: { selector: '.cvv' },
            expiryDate: { selector: '.expiry-date' },
          },
        },
        (instance: any, error: any) => {
          expect(instance).not.toBeNull();
          expect(error).toBeNull();
          setTimeout(done, 1);
        },
      );
    });

    afterEach(() => {
      removeContainers();
    });

    it('automatically inserted', () => {
      enterInputValue(getContainerInput(cardNumber), '4111111111111111');
      enterInputValue(getContainerInput(expiryDate), '1020');
      expect(getContainerInput(cardNumber).value).toEqual('4111-1111-1111-1111');
      expect(getContainerInput(expiryDate).value).toEqual('10 / 20');
    });

    it('ignored if entered ', () => {
      enterInputValue(getContainerInput(cardNumber), '4111-');
      enterInputValue(getContainerInput(expiryDate), '10 / /');
      expect(getContainerInput(cardNumber).value).toEqual('4111');
      expect(getContainerInput(expiryDate).value).toEqual('10 / ');
    });
  });

  describe('with optional cvv.', () => {
    let optionalCvvInstance: any;

    beforeEach((done: DoneFn) => {
      cardNumber = createContainer('class', 'card-number');
      cvv = createContainer('class', 'cvv');
      expiryDate = createContainer('class', 'expiry-date');

      paysafe.fields.setup(
        API_KEY,
        {
          environment: {
            url: window.location.origin,
            assetsUrl: window.location.origin,
          },
          fields: {
            cardNumber: {
              selector: '.card-number',
              separator: '-',
            },
            cvv: {
              selector: '.cvv',
              optional: true,
            },
            expiryDate: { selector: '.expiry-date' },
          },
        },
        (instance: any, error: any) => {
          optionalCvvInstance = instance;
          expect(instance).not.toBeNull();
          expect(error).toBeNull();
          const cardNumberInput = getContainerInput(cardNumber);
          const expiryDateInput = getContainerInput(expiryDate);
          enterInputValue(cardNumberInput, '4111111111111111');
          enterInputValue(expiryDateInput, '1030');
          instance.fields.expiryDate.valid(() => {
            setTimeout(done, 1);
          });
        },
      );
    });

    afterEach(() => {
      removeContainers();
    });

    it('should emit valid event on empty cvv field', (done: DoneFn) => {
      let calls = 0;
      const cvvInput = getContainerInput(cvv);

      optionalCvvInstance.fields.cvv.valid(() => {
        if (++calls === 2) {
          setTimeout(done, 1);
        }
        dispatchBackspace(cvvInput);
      });

      optionalCvvInstance.fields.cvv.invalid(() => {
        dispatchBackspace(cvvInput);
      });

      enterInputValue(cvvInput, '132');
    });
  });

  describe('with mask cvv.', () => {
    beforeEach((done: DoneFn) => {
      cardNumber = createContainer('class', 'card-number');
      cvv = createContainer('class', 'cvv');
      expiryDate = createContainer('class', 'expiry-date');

      paysafe.fields.setup(
        API_KEY,
        {
          environment: {
            url: window.location.origin,
            assetsUrl: window.location.origin,
          },
          fields: {
            cardNumber: {
              selector: '.card-number',
              separator: '-',
            },
            cvv: {
              selector: '.cvv',
              mask: true,
            },
            expiryDate: { selector: '.expiry-date' },
          },
        },
        (instance: any, error: any) => {
          expect(instance).not.toBeNull();
          expect(error).toBeNull();
          setTimeout(done, 1);
        },
      );
    });

    afterEach(() => {
      removeContainers();
    });

    it('should set correct type attribute to all fields', () => {
      expect(getContainerInput(cardNumber).getAttribute('type')).toBe('tel');
      expect(getContainerInput(expiryDate).getAttribute('type')).toBe('tel');
      expect(getContainerInput(cvv).getAttribute('type')).toBe('password');
    });
  });

  describe('With accessibility Error messages', () => {
    beforeEach((done: DoneFn) => {
      cardNumber = createContainer('id', 'card-number');
      cvv = createContainer('id', 'cvv');
      expiryMonth = createContainer('id', 'expiry-year');
      expiryYear = createContainer('id', 'expiry-month');
      paysafe.fields.setup(
        API_KEY,
        {
          fields: {
            cardNumber: {
              selector: '#card-number',
              accessibilityErrorMessage: 'Error in Card Number',
            },
            cvv: {
              selector: '#cvv',
              accessibilityErrorMessage: 'Error in Cvv',
            },
            expiryMonth: {
              selector: '#expiry-month',
              accessibilityErrorMessage: 'Error in Expiry month',
            },
            expiryYear: {
              selector: '#expiry-year',
              accessibilityErrorMessage: 'Error in Expiry year',
            },
          },
        },
        (instance: any, error: any) => {
          expect(error).toBeNull();
          expect(instance).not.toBeNull();
          setTimeout(done, 100);
        },
      );
    });

    afterEach(() => {
      removeContainers(cardNumber, cvv, expiryYear, expiryMonth);
    });

    [
      { containerSelector: 'card-number', validValue: '4111111111111111', errorMessage: 'Error in Card Number' },
      { containerSelector: 'cvv', validValue: '311', errorMessage: 'Error in Cvv' },
      { containerSelector: 'expiry-month', validValue: '33', errorMessage: 'Error in Expiry month' },
      { containerSelector: 'expiry-year', validValue: '99', errorMessage: 'Error in Expiry year' },
    ].forEach((container) => {
      it('should not set error messages on the iframes if accessibilityErrorMessages are specified and there is interaction', () => {
        const ARIA_DESCRIBEDBY = 'aria-describedby';
        const errorContainerId = ARIA_DESCRIBEDBY;
        const element = document.getElementById(container.containerSelector) as HTMLDivElement;
        const containerInput = getContainerInput(element);
        const errorSpan = getContainerBySelector(element, `#${errorContainerId}`);

        enterInputValue(containerInput, container.validValue);
        expect(containerInput.getAttribute(ARIA_DESCRIBEDBY)).toBeNull();
        expect(errorSpan.innerHTML).toBe('');

        dispatchBackspace(containerInput);

        expect(containerInput.getAttribute(ARIA_DESCRIBEDBY)).toBeNull();
        expect(errorSpan.innerHTML).toBe('');
      });

      it('should set error messages on the iframes if accessibilityErrorMessages are specified and blur event is dispached', () => {
        const ARIA_DESCRIBEDBY = 'aria-describedby';
        const errorContainerId = ARIA_DESCRIBEDBY;
        const element = document.getElementById(container.containerSelector) as HTMLDivElement;
        const containerInput = getContainerInput(element);
        const errorSpan = getContainerBySelector(element, `#${errorContainerId}`);

        expect(containerInput.getAttribute(ARIA_DESCRIBEDBY)).toBeNull();
        expect(errorSpan.innerHTML).toBe('');

        dispatchEvent(containerInput, 'blur');

        expect(containerInput.getAttribute(ARIA_DESCRIBEDBY)).toBe(errorContainerId);
        expect(errorSpan.innerHTML).toBe(container.errorMessage);
      });
    });
  });

  describe('Without accessibility properties', () => {
    beforeAll((done: DoneFn) => {
      cardNumber = createContainer('id', 'card-number');
      cvv = createContainer('id', 'cvv');
      expiryMonth = createContainer('id', 'expiry-year');
      expiryYear = createContainer('id', 'expiry-month');
      paysafe.fields.setup(
        API_KEY,
        {
          fields: {
            cardNumber: {
              selector: '#card-number',
            },
            cvv: {
              selector: '#cvv',
            },
            expiryMonth: {
              selector: '#expiry-month',
            },
            expiryYear: {
              selector: '#expiry-year',
            },
          },
        },
        (instance: any, error: any) => {
          expect(error).toBeNull();
          expect(instance).not.toBeNull();
          setTimeout(done, 100);
        },
      );
    });

    afterAll(() => {
      removeContainers(cardNumber, cvv, expiryYear, expiryMonth);
    });

    [
      { containerSelector: 'card-number', validValue: '4111111111111111' },
      { containerSelector: 'cvv', validValue: '311' },
      { containerSelector: 'expiry-month', validValue: '33' },
      { containerSelector: 'expiry-year', validValue: '99' },
    ].forEach((container) => {
      it('should not set error messages on the iframes if accessibilityErrorMessages are not specified', () => {
        const ARIA_DESCRIBEDBY = 'aria-describedby';
        const errorContainerId = ARIA_DESCRIBEDBY;
        const element = document.getElementById(container.containerSelector) as HTMLDivElement;
        const containerInput = getContainerInput(element);
        const errorSpan = getContainerBySelector(element, `#${errorContainerId}`);

        enterInputValue(containerInput, container.validValue);
        expect(containerInput.getAttribute(ARIA_DESCRIBEDBY)).toBeNull();
        expect(errorSpan.innerHTML).toBe('');

        dispatchBackspace(containerInput);

        expect(containerInput.getAttribute(ARIA_DESCRIBEDBY)).toBeNull();
        expect(errorSpan.innerHTML).toBe('');
      });
      it('should set \'secured\' title on the iframes if iframeTitle are not specified', () => {
        const element = document.getElementById(container.containerSelector) as HTMLDivElement;
        const iframeElement = element.getElementsByTagName('iframe')[0];
        expect(iframeElement.title).toBe('secured');
      });
    });
  });

  describe('With iframe titles', () => {
    beforeEach((done: DoneFn) => {
      cardNumber = createContainer('id', 'card-number');
      cvv = createContainer('id', 'cvv');
      expiryMonth = createContainer('id', 'expiry-year');
      expiryYear = createContainer('id', 'expiry-month');
      paysafe.fields.setup(
        API_KEY,
        {
          fields: {
            cardNumber: {
              selector: '#card-number',
              iframeTitle: 'Card Number',
            },
            cvv: {
              selector: '#cvv',
              iframeTitle: 'Cvv',
            },
            expiryMonth: {
              selector: '#expiry-month',
              iframeTitle: 'Expiry month',
            },
            expiryYear: {
              selector: '#expiry-year',
              iframeTitle: 'Expiry year',
            },
          },
        },
        (instance: any, error: any) => {
          expect(error).toBeNull();
          expect(instance).not.toBeNull();
          setTimeout(done, 100);
        },
      );
    });

    afterEach(() => {
      removeContainers(cardNumber, cvv, expiryYear, expiryMonth);
    });

    [
      { containerSelector: 'card-number', validValue: '4111111111111111', iframeTitle: 'Card Number' },
      { containerSelector: 'cvv', validValue: '311', iframeTitle: 'Cvv' },
      { containerSelector: 'expiry-month', validValue: '33', iframeTitle: 'Expiry month' },
      { containerSelector: 'expiry-year', validValue: '99', iframeTitle: 'Expiry year' },
    ].forEach((container) => {
      it('should set proper iframe title on the iframes if iframeTitle are specified', () => {
        const element = document.getElementById(container.containerSelector) as HTMLDivElement;
        const iframeElement = element.getElementsByTagName('iframe')[0];
        expect(iframeElement.title).toBe(container.iframeTitle);
      });
    });
  });
});

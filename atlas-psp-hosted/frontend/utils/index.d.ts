export const TOKENIZE_URI: string;

export const AUTHENTICATE_URI: string;

export type CardValidationPattern = {
  name: string;
  pattern: string;
  lengths: number[];
  codeLength: number;
};

export type CardValidationPatterns = {
  [cardBrand: string]: CardValidationPattern;
};

export class CardValidation {
  public static setPatterns(value: CardValidationPatterns): void;
  public static getCardBrandNameByCardNumber(value: string): string;
  public static getCardBrandValidationPatternByCardValue(value: string): CardValidationPattern;
  public static getCardBrandValidationPatternByName(name: string): CardValidationPattern;
  public static isCardBrandSupportedByMerchant(cardBin: string, brandsToDeviceFingerprint: string[]): boolean;
}

export class PaymentInstrumentValidation {
  public static validateCardHolderName(cardHolderName: string): boolean;
  public static validateCardNumber(cardNumber: string): boolean;
  public static validateCvv(cvv: string, cardBrandName: string): boolean;
  public static validateExpiryDate(expiryDate: string): boolean;
  public static validateExpiryMonth(expiryMonth: string, expiryYear?: string): boolean;
  public static validateExpiryYear(expiryYear: string): boolean;
}

export type Result = {
  value: string;
  offset: number;
};

export interface FieldFormatter {
  add(value: string, addition: string, begin: number, end: number, maxLength: number): Result;
  del(value: string, begin: number, end: number): Result;
  backspace(value: string, begin: number, end: number): Result;
  format(value: string, maxLength: number): Result;
}

export class FormatterFactory {
  public static newCardNumber(separator: string): FieldFormatter;
  public static newExpiryDate(): FieldFormatter;
  public static newExpiryMonth(): FieldFormatter;
  public static newGeneral(): FieldFormatter;
}

export function generateGUID(): string;
export function loadJsFile(filename: string, validateIfLoaded?: Function): Promise<HTMLScriptElement>;
export function catchUnexpectedError(apiIdentifier: string, callback: Function, window?: Window): void;

export interface Communication {
  send(event: string, recipient: Window, message: any, handleReply?: MessageCallback): boolean;
  on(event: string, sender: Window, fn: MessageCallback): void;
  subscribe(event: string, sender: Window, fn: MessageCallback): void;
  unsubscribeForAllEvents(frameReference: Window): void;
}

export function getCommunication(): Communication;

export interface MessageCallback {
  (message: any, reply?: MessageCallback): void;
}

export interface HostedErrorEntity {
  name: string;
  message: string;
  code: string;
  detailedMessage: string;
  displayMessage: string;
  correlationId: string;
  fieldErrors: FieldError[];

  new (code: string, detailedMessage?: string, displayMessage?: string): any;
  toString(): string;
}

export interface FieldError {
  field: string;
  message: string;
}

declare let HostedErrorEntity: HostedErrorEntity;

export class HostedError {
  public static createInvalidNumberOfArgumentsError(instanceId: string): HostedErrorEntity;
  public static createInvalidApiKeyError(): HostedErrorEntity;
  public static createUnhandledErrorError(): HostedErrorEntity;
  public static createAccountConfigurationError(): HostedErrorEntity;
  public static createInvalidOptionsArgumentError(): HostedErrorEntity;
  public static createEnvironmentDoesntMatchError(environment: string): HostedErrorEntity;
  public static createCustomerVaultError(code: string, message: string): HostedErrorEntity;
  public static createNoResponseFromServerError(): HostedErrorEntity;
  public static createInvalidResponseError(): HostedErrorEntity;
  public static createTokenizeInvalidFieldsError(fieldErrors: FieldError[]): HostedErrorEntity;
  public static createInvalidCallbackError(instanceId: string): HostedErrorEntity;
  public static createEventsShouldBeStringError(instanceId: string): HostedErrorEntity;
  public static createFieldNotSupportedError(fieldName: string, instanceId: string): HostedErrorEntity;
  public static createFieldNotSupportedForInstanceError(fieldName: string, instanceId: string): HostedErrorEntity;
  public static createMissingEventsError(instanceId: string): HostedErrorEntity;
  public static createEventWithNameNotSupportedError(eventName: string, instanceId: string): HostedErrorEntity;
  public static createMethodNotSupportedForMultipleFieldsError(instanceId: string): HostedErrorEntity;
  public static createNoFieldsSpecifiedError(instanceId: string): HostedErrorEntity;
  public static createInvalidStyleOptionsError(): HostedErrorEntity;
  public static createInvalidEnvironmentOptionsError(): HostedErrorEntity;
  public static createEnvironmentUrlShouldNotBeEmptyStringError(): HostedErrorEntity;
  public static createEnvironmentAssetsUrlShouldNotBeEmptyStringError(): HostedErrorEntity;
  public static createCssSelectorValueNotAnObject(styleName: string): HostedErrorEntity;
  public static createCssPropertyShouldStringOrNumber(styleName: string, propertyName: string): HostedErrorEntity;
  public static createNoContainerElementFoundError(fieldName: string): HostedErrorEntity;
  public static createMoreThanOneContainerFoundError(fieldName: string): HostedErrorEntity;
  public static createSameContainerFoundForError(firstField: string, secondField: string): HostedErrorEntity;
  public static createMixedExpiryDateConfigurationError(): HostedErrorEntity;
  public static createSelectorsShouldBeStringError(instanceId: string): HostedErrorEntity;
  public static createFailedToInitializeIframesError(): HostedErrorEntity;
  public static createPlaceholderShouldBeStringError(fieldName: string): HostedErrorEntity;
  public static createAccessibilityLabelShouldBeStringError(fieldName: string): HostedErrorEntity;
  public static createAccessibilityErrorMessageShouldBeStringError(fieldName: string): HostedErrorEntity;
  public static createIframeTitleShouldBeStringError(fieldName: string): HostedErrorEntity;
  public static createCardNumberSeparatorShouldBeStringError(): HostedErrorEntity;
  public static createInvalidCardNumberSeparatorError(): HostedErrorEntity;
  public static createInvalidSelectorsConfigurationError(): HostedErrorEntity;
  public static createInvalidThreeDSAmountError(): HostedErrorEntity;
  public static createInvalidThreeDSCurrencyError(): HostedErrorEntity;
  public static createInvalidThreeDSAccountIdError(): HostedErrorEntity;
  public static createNoPaResReturnedFromThreeDSError(): HostedErrorEntity;
  public static createAbortedAuthenticationError(): HostedErrorEntity;
  public static createInvalidHolderNameError(): HostedErrorEntity;
  public static createInvalidBillingAddressCountryError(): HostedErrorEntity;
  public static createInvalidBillingAddressZipError(): HostedErrorEntity;
  public static createInvalidBillingAddressStateError(): HostedErrorEntity;
  public static createInvalidBillingAddressCityError(): HostedErrorEntity;
  public static createInvalidBillingAddressStreetError(): HostedErrorEntity;
  public static createInvalidBillingAddressStreet2Error(): HostedErrorEntity;
  public static createInvalidThreeDS(): HostedErrorEntity;
  public static createInvalidVault(): HostedErrorEntity;
  public static createInvalidBillingAddress(): HostedErrorEntity;
  public static createInvalidShippingAddress(): HostedErrorEntity;
  public static createShippingAddressRecipientName(): HostedErrorEntity;
  public static createInvalidShippingAddressStreetError(): HostedErrorEntity;
  public static createInvalidShippingAddressStreet2Error(): HostedErrorEntity;
  public static createInvalidShippingAddressCityError(): HostedErrorEntity;
  public static createInvalidShippingAddressStateError(): HostedErrorEntity;
  public static createInvalidShippingAddressCountryError(): HostedErrorEntity;
  public static createInvalidShippingAddressZipError(): HostedErrorEntity;
  public static createInvalidCompanyNameError(): HostedErrorEntity;
  public static createInvalidAmountError(): HostedErrorEntity;
  public static createInvalidCurrencyError(): HostedErrorEntity;
  public static createInvalidDetailsError(instanceId: string): HostedErrorEntity;
  public static createInvalidTitleError(instanceId: string): HostedErrorEntity;
  public static createInvalidPaymentDetailsError(instanceId: string): HostedErrorEntity;
  public static createInvalidLocaleError(): HostedErrorEntity;
  public static createInvalidImageUrlError(): HostedErrorEntity;
  public static createInvalidAccountsError(): HostedErrorEntity;
  public static createInvalidAccountIdError(paymentMethod: string): HostedErrorEntity;
  public static createInvalidCloseCallbackError(instanceId: string): HostedErrorEntity;
  public static createInvalidModifySavedCardCallbackError(instanceId: string): HostedErrorEntity;
  public static createCheckoutAlreadyOpenedError(): HostedErrorEntity;
  public static createInvalidButtonColorError(): HostedErrorEntity;
  public static createInvalidButtonLabelError(): HostedErrorEntity;
  public static createFailedToInitializeCheckoutError(): HostedErrorEntity;
  public static createInvalidPaymentMethodError(paymentMethod: string): HostedErrorEntity;
  public static createInvalidLabelError(): HostedErrorEntity;
  public static createPaysafeRequestNotInitialized(): HostedErrorEntity;
  public static createInvalidCountryError(): HostedErrorEntity;
  public static createInvalidRequestShippingAddressProvidedError(): HostedErrorEntity;
  public static createInvalidRequestBillingAddressProvidedError(): HostedErrorEntity;
  public static createInvalidSimulatorParameterError(): HostedErrorEntity;
  public static createInvalidPaysafecardConsumerIdParameterError(): HostedErrorEntity;
  public static createInvalidPayPalShippingPreferenceParameterError(): HostedErrorEntity;
  public static createCurrencyNotSupportedError(requested: string, supported: string[]): HostedErrorEntity;
  public static createPaysafeRequestAlreadyInitialized(): HostedErrorEntity;
  public static createInvalidInitializationTimeout(): HostedErrorEntity;
  public static createFailedToLoadAvailablePaymentMethods(): HostedErrorEntity;
  public static createNoAvailablePaymentMethodsError(): HostedErrorEntity;
  public static createNoBrowserSupportOrNoActiveCardError(): HostedErrorEntity;
  public static createUnparseablePaymentDataError(): HostedErrorEntity;
  public static createInvalidContainerIdError(): HostedErrorEntity;
  public static createUnableToShowButtonsError(requested: string[], supported: string[]): HostedErrorEntity;
  public static createAppleMerchantValidationError(): HostedErrorEntity;
  public static createInvalidButtonTypeError(): HostedErrorEntity;
  public static createTokenizationCallbackNotProvidedError(): HostedErrorEntity;
  public static createEnvironmentCantBeChangedError(): HostedErrorEntity;
  public static createInvalidOptionalCvvProvidedError(): HostedErrorEntity;
  public static createInvalidFieldParameterError(field: string, parameter: string): HostedErrorEntity;
  public static createInsecurePageError(): HostedErrorEntity;
  public static createInvalidDisplayPaymentMethodsError(): HostedErrorEntity;
  public static createDuplicatePaymentMethodsError(): HostedErrorEntity;
  public static createDisplayPaymentMethodsNotSupportedError(supportedPaymentMethods: string[]): HostedErrorEntity;
  public static createInvalidSingleUseProfileTokenError(): HostedErrorEntity;
  public static createInvalidShowSaveCardCheckboxesValue(): HostedErrorEntity;
  public static createInvalidHideAmountValue(): HostedErrorEntity;
  public static createThreeDSecureMerchantConfigurationError(): HostedErrorEntity;
  public static createInvalidUseThreeDSecureVersion2(): HostedErrorEntity;
  public static createThreeDSecureVersion2NotEnabled(): HostedErrorEntity;
  public static createInvalidBillingAddressUseAsShippingAddressError(): HostedErrorEntity;
  public static createInvalidShippingAddressShipMethodError(value: string): HostedErrorEntity;
  public static createInvalidShippingAddressOperation(): HostedErrorEntity;
}

export class BasicValidation {
  public static isString(value: any): boolean;
  public static isStringInvalid(value: string, maxLength: number): boolean;
  public static isOptionalString(value: any): boolean;
  public static isNumber(value: any): boolean;
  public static isOptionalNumber(value: any): boolean;
  public static isFunction(value: any): boolean;
  public static isOptionalFunction(value: any): boolean;
  public static isObject(value: any): boolean;
  public static isOptionalObject(value: any): boolean;
  public static isArray(value: any): boolean;
  public static isOptionalArray(value: any): boolean;
  public static isProvided(value: any): boolean;
  public static isApiKey(value: any): boolean;
  public static isBoolean(value: any): boolean;
  public static isOptionalBoolean(value: any): boolean;
  public static isMaxNineDigits(value: any): boolean;
  public static isSingleUseProfileToken(value: any): boolean;
  public static isCountryValid(value: any): boolean;
  public static isCurrencyValid(value: any): boolean;
  public static isDateValid(value: any): boolean;
  public static isDateTimeValid(value: any): boolean;
  public static isCurrencyValid(value: any): boolean;
  public static containsString(array: string[], value: string): boolean;
  public static isOptionalArrayElement(values: Array<string>, value: string): boolean;
  public static isOptionalNumberInRange(value: number, min: number, max: number): boolean;
  public static isOptionalDateValid(value: string): boolean;
  public static isAmountValid(amount: number, minAmount: number): boolean;
}

export class ThreeDSv2Validation {
  public static validateOptions(threeDSv2Options: ThreeDSv2Options): HostedErrorEntity;
}

export type ThreeDSv2Options = {
  useThreeDSecureVersion2?: boolean;
  authenticationPurpose?: string;
  maxAuthorizationsForInstalmentPayment?: number;
  billingCycle?: BillingCycle;
  electronicDelivery?: ElectronicDelivery;
  profile?: Profile;
  messageCategory?: string;
  requestorChallengePreference?: string;
  transactionIntent?: string;
  initialPurchaseTime?: string;
  orderItemDetails?: OrderItemDetails;
  purchasedGiftCardDetails?: PurchasedGiftCardDetails;
  userAccountDetails?: UserAccountDetails;
  force3DS1?: boolean;
};

export type UserAccountDetails = {
  addCardAttemptsForLastDay?: number;
  changedDate?: string;
  changedRange?: string;
  createdDate?: string;
  createdRange?: string;
  passwordChangedDate?: string;
  passwordChangedRange?: string;
  paymentAccountDetails?: PaymentAccountDetails;
  priorThreeDSAuthentication?: PriorThreeDSAuthentication;
  shippingDetailsUsage?: ShippingDetailsUsage;
  suspiciousAccountActivity?: boolean;
  totalPurchasesSixMonthCount?: number;
  transactionCountForPreviousDay?: number;
  transactionCountForPreviousYear?: number;
  travelDetails?: TravelDetails;
  userLogin?: UserLogin;
};

export type BillingCycle = {
  endDate: string;
  frequency: number;
};

export type ElectronicDelivery = {
  email: string;
  isElectronicDelivery: boolean;
};

export type Profile = {
  email: string;
  cellPhone: string;
  phone: string;
};

export type OrderItemDetails = {
  preOrderItemAvailabilityDate: string;
  reorderItemsIndicator: string;
  shippingIndicator: string;
  preOrderPurchaseIndicator: string;
};

export type PurchasedGiftCardDetails = {
  amount: number;
  count: number;
  currency: string;
};

export type ShippingDetailsUsage = {
  initialUsageDate: string;
  initialUsageRange: string;
  cardHolderNameMatch: boolean;
};

export type PaymentAccountDetails = {
  createdDate: string;
  createdRange: string;
};

export type UserLogin = {
  data: string;
  authenticationMethod: string;
  time: string;
};

export type TravelDetails = {
  departureDate: string;
  passengerFirstName: string;
  passengerLastName: string;
  origin: string;
  destination: string;
  airlineCarrier: string;
  isAirTravel: boolean;
};

export type PriorThreeDSAuthentication = {
  data: string;
  method: string;
  time: string;
  id: string;
};

export interface ErrorListener {
  (error: CustomerVaultError, originalData: string, status: number): void;
}

export interface SuccessListener {
  (data: any, status: number): void;
}

interface IsResponseValidFn {
  (response: any): boolean;
}

export type RequestData = {
  apiKey: string;
  clientInfo: ClientInfo;
  body?: any;
};

export class AjaxRequest {
  public static send(
    url: string,
    requestData: RequestData,
    onError: ErrorListener,
    onSuccess: SuccessListener,
    isResponseValid?: IsResponseValidFn
  ): void;
  public static get(
    url: string,
    requestData: RequestData,
    onError: ErrorListener,
    onSuccess: SuccessListener,
    isResponseValid?: IsResponseValidFn
  ): void;
}

export namespace Ajax {
  export interface Callback {
    (status: number, data: any): void;
  }
  export type Headers = { [name: string]: string };

  export function get(url: string, headers: Headers, callback: Callback): void;
  export function post(url: string, data: string, headers: Headers, callback: Callback): void;
}

export type ThreeDSecure = {
  amount: number;
  currency: string;
  accountId: number;
  merchantUrl: string;
};

export type ThreeDSecureV2 = ThreeDSecure & {
  deviceFingerprintingId: string;
  authenticationPurpose?: string;
  maxAuthorizationsForInstalmentPayment?: number;
  billingCycle?: {
    endDate?: string;
    frequency?: number;
  };
  electronicDelivery?: {
    email?: string;
    isElectronicDelivery?: boolean;
  };
  profile?: {
    email?: string;
    cellPhone?: string;
    phone?: string;
  };
  messageCategory?: string;
  requestorChallengePreference?: string;
  transactionIntent?: string;
  initialPurchaseTime?: string;
  orderItemDetails?: {
    preOrderItemAvailabilityDate?: string;
    reorderItemsIndicator?: string;
    shippingIndicator?: string;
    preOrderPurchaseIndicator?: string;
  };
  purchasedGiftCardDetails?: {
    amount?: number;
    count?: number;
    currency?: string;
  };
  userAccountDetails?: {
    addCardAttemptsForLastDay?: number;
    changedDate?: string;
    changedRange?: string;
    createdDate?: string;
    createdRange?: string;
    passwordChangedDate?: string;
    passwordChangedRange?: string;
    totalPurchasesSixMonthCount?: number;
    transactionCountForPreviousDay?: number;
    transactionCountForPreviousYear?: number;
    suspiciousAccountActivity?: boolean;
    shippingDetailsUsage?: {
      initialUsageDate?: string;
      initialUsageRange?: string;
      cardHolderNameMatch?: boolean;
    };
    paymentAccountDetails?: {
      createdDate?: string;
      createdRange?: string;
    };
    userLogin?: {
      data?: string;
      authenticationMethod?: string;
      time?: string;
    };
    travelDetails?: {
      departureDate?: string;
      passengerFirstName?: string;
      passengerLastName?: string;
      origin?: string;
      destination?: string;
      airlineCarrier?: string;
      isAirTravel?: boolean;
    };
    priorThreeDSAuthentication?: {
      data?: string;
      method?: string;
      time?: string;
      id?: string;
    };
  };
  force3DS1?: boolean;
};

export type TokenizeRequest = BasicRequest & {
  threeDSecure?: ThreeDSecure | ThreeDSecureV2;
};

export type SavedCardTokenizeRequest = BasicRequest & {
  threeDSecure?: ThreeDSecure | ThreeDSecureV2;
  singleUseProfileToken: string;
};

export type TokenizeResponse = BasicResponse & {
  threeDSecure: {
    id: string;
    acsURL: string;
    paReq: string;
  };
};

export type AuthenticationRequest = BasicRequest & {
  threeDSecureAuthentication: {
    paRes: string;
    accountId: number;
  };
};

export type ThreeDsV2Config = {
  merchantEnabled: boolean;
  brandsToDeviceFingerprint: string[];
};

export type ThreeDsV2Details = {
  tokenizeRequest: TokenizeRequest | SavedCardTokenizeRequest;
  brandsToDeviceFingerprint: string[];
  clientInfo: ClientInfo;
  apiKey: string;
  environment: string;
  cardBin?: string;
};

export type BasicRequest = {
  card: Card | SavedCard;
  billingAddress?: BillingAddress;
  shippingAddress?: ShippingAddress;
  useThreeDSecureVersion2?: boolean;
};

export type BasicResponse = {
  paymentToken?: string;
  error?: CustomerVaultError;
};

export type ErrorResponse = {
  customerVaultError?: CustomerVaultError;
  hostedError?: HostedErrorEntity;
  originalData?: string;
  status?: number;
};

export type CustomerVaultError = {
  code: string;
  fieldErrors: [
    {
      error: string;
      field: string;
    }
  ];
  links: [
    {
      href: string;
      rel: string;
    }
  ];
  message: string;
};

export type ClientInfo = {
  correlationId: string;
  apiKey?: string;
  version: string;
  invocationId?: string;
  appName: string;
  paymentMethodHeaders?: PaymentMethodHeaders;
};

export type Card = {
  cardNum: string;
  cardExpiry: {
    month: string;
    year: string;
  };
  cvv?: string;
  holderName?: string;
};

export type SavedCard = {
  cvv: string;
  paymentToken: string;
  holderName?: string;
};

type BillingAddress = {
  country: string;
  zip: string;
  state?: string;
  city?: string;
  street?: string;
  street2?: string;
  useAsShippingAddress?: boolean;
};

export type ShippingAddress = {
  recipientName?: string;
  city?: string;
  country?: string;
  zip?: string;
  street?: string;
  street2?: string;
  state?: string;
  shipMethod?: string;
};

export type FormDetails = {
  acsUrl: string;
  instanceId: string;
  paReq: string;
  invocationId: string;
  assetUrl: string;
  environmentUrl: string;
  appName: string;
  version: string;
};

export type DeviceFingerprintingResponse = {
  threatMetrixEnabled: boolean;
  threatMetrixOrgId?: string;
};

export type UnhandledError = {
  message: string;
  errorType: string;
  stack?: string;
  source?: string;
  lineNo?: number;
  colNo?: number;
};

export class ThreeDSHtmlUtil {
  public static openBankIframeMock(details: FormDetails, callback: Function): Window;
  public static removeThreeDSElements(): void;
}

export interface CssProperties {
  [property: string]: string | number;
}

export interface MediaQuery {
  [query: string]: CssProperties;
}

export interface Style {
  [selector: string]: MediaQuery | CssProperties;
}

export class StyleHelper {
  public static applyStyle(style: Style): StyleSheet;
}

export namespace Environment {
  export const LIVE: string;

  export type ResourceUrls = {
    url?: string;
    assetsUrl?: string;
  };

  export function validate(environment?: string | ResourceUrls): void;
  export function validateRequest(environment?: string | ResourceUrls): void;
  export function resolveEnvironmentUrl(environment?: string | ResourceUrls): string;
  export function unresolveEnvironmentUrl(environment?: string | ResourceUrls): string;
  export function resolveAssetsUrl(environment?: string | ResourceUrls): string;
}

export const PAYSAFE_JS: string;

export const PAYSAFE_CHECKOUT: string;

export const PAYSAFE_REQUEST: string;

export type LogDetails = {
  environmentUrl: string;
  clientInfo: ClientInfo;
};

export enum LogType {
  ERROR,
  CONVERSION,
}

export interface LogMessageEntity {
  type: LogType;
  message: any;
  new (type: LogType, message: any): any;
}

declare let LogMessageEntity: LogMessageEntity;

export class Logger {
  public static log(logMessage: LogMessageEntity, logDetails: LogDetails): void;
}

export class LogMessage {
  public static createNoPaResFromAcsMessage(): LogMessageEntity;
  public static createTokenizeFunctionCallMessage(): LogMessageEntity;
  public static createTokenizeWith3dsFunctionCallMessage(): LogMessageEntity;
  public static createReceivedTokenMessage(): LogMessageEntity;
  public static createSuccessfulRedirectToAcsServerMessage(): LogMessageEntity;
  public static createSuccessfulReceivingOfPaResMessage(): LogMessageEntity;
  public static createSetupFunctionInvokationMessage(hostedFieldsInstanceId: string, version: string): LogMessageEntity;
  public static createUnhandledErrorMessage(error: string): LogMessageEntity;
  public static createUnhandledJsError(error: UnhandledError): LogMessageEntity;
  public static createCardValidationPatternsNotFoundMessage(): LogMessageEntity;
  public static createParsingResponseErrorMessage(data: string): LogMessageEntity;
  public static createUnexpectedFramesSetErrorMessage(
    expectedFramesSet: string,
    loadedFramesSet: string
  ): LogMessageEntity;
  public static createAllFieldsInitializedMessage(): LogMessageEntity;
  public static createHostedFieldsInitializeTimeoutPassedError(): LogMessageEntity;
  public static createCheckoutFunctionInvocationMessage(): LogMessageEntity;
  public static createCheckoutIframeInitializedMessage(): LogMessageEntity;
  public static createSuccessfulReceivingOfDeviceFingerprintingConfiguration(): LogMessageEntity;
  public static createFailedToReceiveDeviceFingerprintingConfiguration(): LogMessageEntity;
  public static createSuccessfulReceivingOfDetailsConfiguration(time: number): LogMessageEntity;
  public static createFailToReceiveDetails(time: number): LogMessageEntity;
  public static createFailedToReceivePaymentMethodConfiguration(time: number): LogMessageEntity;
  public static createSuccessfulReceivingOfPaymentMethodConfiguration(time: number): LogMessageEntity;
  public static createRequestInitFunctionInvocationMessage(): LogMessageEntity;
  public static createRequestCanMakePaymentFunctionInvocationMessage(): LogMessageEntity;
  public static createRequestUpdateFunctionInvocationMessage(): LogMessageEntity;
  public static createSuccessfulCreationOfButtonMessage(paymentMethod: string): LogMessageEntity;
  public static createCompletedValidationMessage(): LogMessageEntity;
  public static createFailedToCompleteValidationMessage(additionalDetails: string): LogMessageEntity;
  public static createSuccessfulUpdateSavedCardMessage(): LogMessageEntity;
  public static createSuccessfulDeleteSavedCardMessage(): LogMessageEntity;
  public static createSuccessfulReceivedTokenForSavedCardMessage(): LogMessageEntity;
  public static createFailedToUpdateSavedCardMessage(): LogMessageEntity;
  public static createFailedToDeleteSavedCardMessage(): LogMessageEntity;
  public static createFailedToReceiveTokenForSavedCardMessage(): LogMessageEntity;
  public static createThreeDSecureSdkLoadingFailed(code?: string, message?: string): LogMessageEntity;
  public static createThreeDSecureSdkChallengeError(code: string, message: string): LogMessageEntity;
  public static createAbortedAuthenticationError(): LogMessageEntity;
  public static createAutofillEvent(): LogMessageEntity;
  public static createMultipleTokenizeFunctionInvokationMessage(): LogMessageEntity;
}

export interface IosHelper {
  isDeviceIos(): boolean;
  appendElement(element: HTMLElement): void;
  resolveIosStyles(): void;
  removeBodyStyles(): void;
  scrollToDefaultPosition(): void;
  registerForTouchStartEvent(): void;
}

declare let iosHelper: IosHelper;

export namespace Key {
  export type Definition = {
    alias: string;
    keyCode: Array<number>;
    value?: string;
  };

  export const BACKSPACE: Definition;
  export const DELETE: Definition;
  export const TAB: Definition;
  export const ENTER: Definition;
  export const SHIFT: Definition;
  export const PAGE_UP: Definition;
  export const PAGE_DOWN: Definition;
  export const END: Definition;
  export const HOME: Definition;
  export const LEFT: Definition;
  export const UP: Definition;
  export const RIGHT: Definition;
  export const DOWN: Definition;
  export const INSERT: Definition;
  export const F1: Definition;
  export const F2: Definition;
  export const F3: Definition;
  export const F4: Definition;
  export const F5: Definition;
  export const F6: Definition;
  export const F7: Definition;
  export const F8: Definition;
  export const F9: Definition;
  export const F10: Definition;
  export const F11: Definition;
  export const F12: Definition;
  export const SPACE: Definition;
  export const DASH: Definition;
  export const SLASH: Definition;
  export const NUM_0: Definition;
  export const NUM_1: Definition;
  export const NUM_2: Definition;
  export const NUM_3: Definition;
  export const NUM_4: Definition;
  export const NUM_5: Definition;
  export const NUM_6: Definition;
  export const NUM_7: Definition;
  export const NUM_8: Definition;
  export const NUM_9: Definition;
  export const X: Definition;
  export const Y: Definition;
  export const Z: Definition;

  export function getKeySet(...extra: Array<Definition>): Array<Definition>;
  export function find(keyCode: number, keys: Array<Definition>): Definition;
  export function isModifier(event: KeyboardEvent): boolean;
  export function isMobileDeviceKey(event: KeyboardEvent): boolean;
}

export namespace InputField {
  export type Range = {
    begin: number;
    end: number;
    length: number;
  };

  export function getFirstInputElement(): HTMLInputElement;
  export function getNextChar(inputField: HTMLInputElement): string;
  export function getPrevChar(inputField: HTMLInputElement): string;
  export function getSelectionRange(el: HTMLInputElement): Range;
  export function setValue(el: HTMLInputElement, value: string, offset?: number): void;
  export function moveCursor(inputField: HTMLInputElement, position: number): void;
  export function getClip(evt: UIEvent): string;
  export function addEventListener(element: HTMLInputElement, event: string, handler: (ev: UIEvent) => any): any;
  export function preventDefault(event: Event): void;
  export function isAutofill(event: Event): boolean;
  export function isMicrosoftBrowser(): boolean;
  export function isIE(): boolean
}

export class AmountFormatter {
  public static getDecimalPlaces(currency: string): number;
  public static formatAmount(amount: number, decimalPlaces: number, locale?: string): string;
}

export class ThreeDSecureUtil {
  public static handleThreeDsV2Lifecycle(details: ThreeDsV2Details): Promise<string>;
  public static handleThreeDsV2SavedCardLifecycle(details: ThreeDsV2Details): Promise<string>;
  public static start(apiKey: string, options: ThreeDSv2SdkInvocationOptions, logDetails: LogDetails): Promise<string>;
  public static challenge(
    apiKey: string,
    options: ThreeDSv2SdkChallengeOptions,
    logDetails: LogDetails
  ): Promise<string>;
}

export class TokenizationHandler {
  public static tokenizeWithoutThreeDS(details: ThreeDsV2Details): Promise<string>;
  public static tokenizeWithThreeDS(
    details: ThreeDsV2Details,
    deviceFingerprintingId: string
  ): Promise<TokenizeV2Response>;
}

export type ThreeDSv2SdkInvocationOptions = {
  environment?: string;
  accountId: number;
  card: {
    cardBin: string;
  };
};

export type ThreeDSv2SdkChallengeOptions = {
  environment?: string;
  sdkChallengePayload: string;
};

export type TokenizeV2Response = BasicResponse & {
  threeDSecure: {
    sdkChallengePayload: string;
  };
};

export class AuthenticationHandler {
  public static authenticate(details: AuthenticationV2Details): Promise<string>;
}

export type AuthenticationV2Details = {
  environmentUrl: string;
  apiKey: string;
  clientInfo: ClientInfo;
  authenticationRequest: AuthenticationV2Request;
};

export type AuthenticationV2Request = BasicRequest & {
  threeDSecureAuthentication: {
    accountId: number;
    authenticationId: string;
  };
};

export type PaymentMethodHeaders = {
  simulator?: string;
};

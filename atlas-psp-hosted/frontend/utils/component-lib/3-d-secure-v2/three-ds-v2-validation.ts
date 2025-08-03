import { BasicValidation } from '../basic-validation';
import { FieldError } from '../errors/field-error';
import { HostedError } from '../errors/error';
import { HostedErrorEntity } from '../errors/hosted-error-entity';
import { ThreeDSv2UserValidation } from './three-ds-v2-user-validation';

export type ThreeDSv2Options = {
  useThreeDSecureVersion2?: boolean;
  authenticationPurpose?: string;
  maxAuthorizationsForInstalmentPayment?: number;
  billingCycle?: {
    endDate: string;
    frequency: number;
  };
  electronicDelivery?: ElectronicDelivery;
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
  userAccountDetails?: UserAccountDetails;
  force3DS1?: boolean;
};

export type ElectronicDelivery = {
  email?: string;
  isElectronicDelivery?: boolean;
};

export type UserAccountDetails = {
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

export class ThreeDSv2Validation {
  private static readonly authenticationPurposeValues: Array<string> = [
    'PAYMENT_TRANSACTION',
    'RECURRING_TRANSACTION',
    'INSTALMENT_TRANSACTION',
    'ADD_CARD',
    'MAINTAIN_CARD',
    'EMV_TOKEN_VERIFICATION',
  ];

  private static readonly messageCategoryValues: Array<string> = ['PAYMENT', 'NON_PAYMENT'];

  private static readonly requestorChallengePreferenceValues: Array<string> = [
    'NO_PREFERENCE',
    'CHALLENGE_REQUESTED',
    'CHALLENGE_MANDATED',
  ];

  private static readonly transactionIntentValues: Array<string> = [
    'GOODS_OR_SERVICE_PURCHASE',
    'CHECK_ACCEPTANCE',
    'ACCOUNT_FUNDING',
    'QUASI_CASH_TRANSACTION',
    'PREPAID_ACTIVATION',
  ];

  private static readonly preOrderPurchaseIndicatorValues: Array<string> = [
    'MERCHANDISE_AVAILABLE',
    'FUTURE_AVAILABILITY',
  ];

  private static readonly reorderItemsIndicatorValues: Array<string> = ['FIRST_TIME_ORDER', 'REORDER'];

  private static readonly shippingIndicatorValues: Array<string> = [
    'SHIP_TO_BILLING_ADDRESS',
    'SHIP_TO_VERIFIED_ADDRESS',
    'SHIP_TO_DIFFERENT_ADDRESS',
    'SHIP_TO_STORE',
    'DIGITAL_GOODS',
    'TRAVEL_AND_EVENT_TICKETS',
    'OTHER',
  ];

  public static validateOptions = (options: ThreeDSv2Options): HostedErrorEntity => {
    if (!BasicValidation.isProvided(options)) {
      return;
    }

    return ThreeDSv2Validation.runValidations(options);
  };

  private static runValidations = (options: ThreeDSv2Options): HostedErrorEntity => {
    if (!BasicValidation.isObject(options)) {
      return HostedError.createInvalidThreeDS();
    }

    const invalidFields = new Array<FieldError>();
    if (!BasicValidation.isOptionalBoolean(options.useThreeDSecureVersion2)) {
      invalidFields.push({
        field: 'threeDS.useThreeDSecureVersion2',
        message: 'should be a valid boolean',
      });
    }

    if (!BasicValidation.isOptionalBoolean(options.force3DS1)) {
      invalidFields.push({
        field: 'threeDS.force3DS1',
        message: 'should be a valid boolean',
      });
    }

    if (
      BasicValidation.isProvided(options.authenticationPurpose)
      && !ThreeDSv2Validation.isAuthenticationPurposeValid(options.authenticationPurpose)
    ) {
      invalidFields.push({
        field: 'threeDS.authenticationPurpose',
        message:
          "doesn't match any of the predefined values "
          + `(possible: INSTALMENT_TRANSACTION, PAYMENT_TRANSACTION; actual: ${options.authenticationPurpose})`,
      });
    }

    if (
      ThreeDSv2Validation.isInstalmentTransaction(options.authenticationPurpose)
      && !BasicValidation.isProvided(options.maxAuthorizationsForInstalmentPayment)
    ) {
      invalidFields.push({
        field: 'threeDS.maxAuthorizationsForInstalmentPayment',
        message: 'required when authenticationPurpose is INSTALMENT_TRANSACTION',
      });
    }

    if (
      BasicValidation.isProvided(options.maxAuthorizationsForInstalmentPayment)
      && !ThreeDSv2Validation
        .isMaxAuthorizationsForInstalmentPaymentValid(options.maxAuthorizationsForInstalmentPayment)
    ) {
      invalidFields.push({
        field: 'threeDS.maxAuthorizationsForInstalmentPayment',
        message: 'has to be a number between 1 and 999',
      });
    }

    if (
      ThreeDSv2Validation.isInstalmentTransaction(options.authenticationPurpose)
      && !BasicValidation.isObject(options.billingCycle)
    ) {
      invalidFields.push({
        field: 'threeDS.billingCycle',
        message: 'required when authenticationPurpose is INSTALMENT_TRANSACTION',
      });
    }

    if (
      ThreeDSv2Validation.isInstalmentTransaction(options.authenticationPurpose)
      && BasicValidation.isObject(options.billingCycle)
      && !BasicValidation.isOptionalDateValid(options.billingCycle.endDate)
    ) {
      invalidFields.push({
        field: 'threeDS.billingCycle.endDate',
        message: 'should be a valid ISO 8601 date format YYYY-MM-DD',
      });
    }

    if (
      ThreeDSv2Validation.isInstalmentTransaction(options.authenticationPurpose)
      && BasicValidation.isObject(options.billingCycle)
      && !ThreeDSv2Validation.isFrequencyValid(options.billingCycle.frequency)
    ) {
      invalidFields.push({
        field: 'threeDS.billingCycle.frequency',
        message: 'has to be a number between 0 and 9999',
      });
    }

    if (
      !ThreeDSv2Validation.isInstalmentTransaction(options.authenticationPurpose)
      && BasicValidation.isObject(options.billingCycle)
      && !BasicValidation.isDateValid(options.billingCycle.endDate)
    ) {
      invalidFields.push({
        field: 'threeDS.billingCycle.endDate',
        message: 'should be a valid ISO 8601 date format YYYY-MM-DD',
      });
    }

    if (
      !ThreeDSv2Validation.isInstalmentTransaction(options.authenticationPurpose)
      && BasicValidation.isObject(options.billingCycle)
      && BasicValidation.isProvided(options.billingCycle.frequency)
      && !ThreeDSv2Validation.isFrequencyValid(options.billingCycle.frequency)
    ) {
      invalidFields.push({
        field: 'threeDS.billingCycle.frequency',
        message: 'has to be a number between 0 and 9999',
      });
    }

    invalidFields.push(...ThreeDSv2Validation.runElectronicDeliveryValidation(options.electronicDelivery));
    invalidFields.push(...ThreeDSv2Validation.runProfileValidation(options));

    if (
      BasicValidation.isProvided(options.messageCategory)
      && !ThreeDSv2Validation.isMessageCategoryValid(options.messageCategory)
    ) {
      invalidFields.push({
        field: 'threeDS.messageCategory',
        message:
          "doesn't match any of the predefined values "
          + `(possible: PAYMENT, NON_PAYMENT; actual: ${options.messageCategory})`,
      });
    }

    if (
      BasicValidation.isProvided(options.requestorChallengePreference)
      && !ThreeDSv2Validation.isRequestorChallengePreferenceValid(options.requestorChallengePreference)
    ) {
      invalidFields.push({
        field: 'threeDS.requestorChallengePreference',
        message:
          "doesn't match any of the predefined values (possible: NO_PREFERENCE, CHALLENGE_REQUESTED, "
          + `CHALLENGE_MANDATED; actual: ${options.requestorChallengePreference})`,
      });
    }

    if (
      BasicValidation.isProvided(options.transactionIntent)
      && !ThreeDSv2Validation.isTransactionIntentValid(options.transactionIntent)
    ) {
      invalidFields.push({
        field: 'threeDS.transactionIntent',
        message:
          "doesn't match any of the predefined values (possible: GOODS_OR_SERVICE_PURCHASE, CHECK_ACCEPTANCE, "
          + `ACCOUNT_FUNDING, QUASI_CASH_TRANSACTION, PREPAID_ACTIVATION; actual: ${options.transactionIntent})`,
      });
    }

    if (
      ThreeDSv2Validation.isInstalmentTransaction(options.authenticationPurpose)
      && ThreeDSv2Validation.isMessageNonPayment(options.messageCategory)
      && !BasicValidation.isProvided(options.initialPurchaseTime)
    ) {
      invalidFields.push({
        field: 'threeDS.initialPurchaseTime',
        message: 'required when authenticationPurpose is INSTALMENT_TRANSACTION and messageCategory is NON_PAYMENT',
      });
    }

    if (!BasicValidation.isDateTimeValid(options.initialPurchaseTime)) {
      invalidFields.push({
        field: 'threeDS.initialPurchaseTime',
        message: 'should be a valid ISO 8601 date time format, i.e., YYYY-MM-DDTHH:MM:SSZ',
      });
    }

    invalidFields.push(...ThreeDSv2Validation.runOrderItemDetailsValidation(options));
    invalidFields.push(...ThreeDSv2Validation.runPurchasedGiftCardDetailsValidation(options));

    if (BasicValidation.isProvided(options.userAccountDetails)) {
      invalidFields.push(...ThreeDSv2UserValidation.runUserAccountDetails(options.userAccountDetails));
    }

    if (invalidFields.length > 0) {
      return HostedError.createTokenizeInvalidFieldsError(invalidFields);
    }

    return undefined;
  };

  private static runElectronicDeliveryValidation = (electronicDelivery: ElectronicDelivery): FieldError[] => {
    const invalidFields = new Array<FieldError>();
    if (!BasicValidation.isProvided(electronicDelivery)) {
      return invalidFields;
    }
    if (!BasicValidation.isObject(electronicDelivery)) {
      invalidFields.push({ field: 'threeDS.electronicDelivery', message: 'should be object' });
      return invalidFields;
    }
    if (
      BasicValidation.isProvided(electronicDelivery.email)
      && !ThreeDSv2Validation.isEmailValid(electronicDelivery.email)
    ) {
      invalidFields.push({
        field: 'threeDS.electronicDelivery.email',
        message: 'should be a valid email',
      });
    }
    if (!BasicValidation.isOptionalBoolean(electronicDelivery.isElectronicDelivery)) {
      invalidFields.push({
        field: 'threeDS.electronicDelivery.isElectronicDelivery',
        message: 'should be a valid boolean',
      });
    }
    return invalidFields;
  };

  private static runProfileValidation = (options: ThreeDSv2Options): FieldError[] => {
    const invalidFields = new Array<FieldError>();
    if (!BasicValidation.isProvided(options.profile)) {
      return invalidFields;
    }
    if (!BasicValidation.isObject(options.profile)) {
      invalidFields.push({ field: 'threeDS.profile', message: 'should be object' });
      return invalidFields;
    }
    if (BasicValidation.isProvided(options.profile.email) && !ThreeDSv2Validation.isEmailValid(options.profile.email)) {
      invalidFields.push({ field: 'threeDS.profile.email', message: 'should be a valid email' });
    }
    if (
      BasicValidation.isProvided(options.profile.cellPhone)
      && BasicValidation.isStringInvalid(options.profile.cellPhone, 40)
    ) {
      invalidFields.push({
        field: 'threeDS.profile.cellPhone',
        message: 'size must be between 0 and 40',
      });
    }
    if (
      BasicValidation.isProvided(options.profile.phone)
      && BasicValidation.isStringInvalid(options.profile.phone, 40)
    ) {
      invalidFields.push({
        field: 'threeDS.profile.phone',
        message: 'size must be between 0 and 40',
      });
    }
    return invalidFields;
  };

  private static isInstalmentTransaction = (value: string): boolean =>
    ThreeDSv2Validation.isAuthenticationPurposeValid(value) && value === 'INSTALMENT_TRANSACTION';

  private static isMaxAuthorizationsForInstalmentPaymentValid = (value: number): boolean =>
    BasicValidation.isNumberInRange(value, 1, 999);

  private static isAuthenticationPurposeValid = (authenticationPurpose: string): boolean =>
    BasicValidation.containsString(ThreeDSv2Validation.authenticationPurposeValues, authenticationPurpose);

  private static isMessageCategoryValid = (value: string): boolean =>
    BasicValidation.containsString(ThreeDSv2Validation.messageCategoryValues, value);

  private static isRequestorChallengePreferenceValid = (value: string): boolean =>
    BasicValidation.containsString(ThreeDSv2Validation.requestorChallengePreferenceValues, value);

  private static isTransactionIntentValid = (value: string): boolean =>
    BasicValidation.containsString(ThreeDSv2Validation.transactionIntentValues, value);

  private static runOrderItemDetailsValidation = (options: ThreeDSv2Options): FieldError[] => {
    const invalidFields = new Array<FieldError>();
    if (!BasicValidation.isProvided(options.orderItemDetails)) {
      return invalidFields;
    }
    if (!BasicValidation.isObject(options.orderItemDetails)) {
      invalidFields.push({ field: 'threeDS.orderItemDetails', message: 'should be object' });
      return invalidFields;
    }
    if (!BasicValidation.isOptionalDateValid(options.orderItemDetails.preOrderItemAvailabilityDate)) {
      invalidFields.push({
        field: 'threeDS.orderItemDetails.preOrderItemAvailabilityDate',
        message: 'should be a valid ISO 8601 date format YYYY-MM-DD',
      });
    }
    if (
      !BasicValidation.isOptionalArrayElement(
        ThreeDSv2Validation.preOrderPurchaseIndicatorValues,
        options.orderItemDetails.preOrderPurchaseIndicator,
      )
    ) {
      invalidFields.push({
        field: 'threeDS.orderItemDetails.preOrderPurchaseIndicator',
        message:
          "doesn't match any of the predefined values (possible: MERCHANDISE_AVAILABLE, FUTURE_AVAILABILITY; "
          + `actual: ${options.orderItemDetails.preOrderPurchaseIndicator})`,
      });
    }
    if (
      !BasicValidation.isOptionalArrayElement(
        ThreeDSv2Validation.reorderItemsIndicatorValues,
        options.orderItemDetails.reorderItemsIndicator,
      )
    ) {
      invalidFields.push({
        field: 'threeDS.orderItemDetails.reorderItemsIndicator',
        message:
          "doesn't match any of the predefined values (possible: FIRST_TIME_ORDER, REORDER; "
          + `actual: ${options.orderItemDetails.reorderItemsIndicator})`,
      });
    }
    if (
      !BasicValidation.isOptionalArrayElement(
        ThreeDSv2Validation.shippingIndicatorValues,
        options.orderItemDetails.shippingIndicator,
      )
    ) {
      invalidFields.push({
        field: 'threeDS.orderItemDetails.shippingIndicator',
        message:
          "doesn't match any of the predefined values (possible: SHIP_TO_BILLING_ADDRESS, "
          + 'SHIP_TO_VERIFIED_ADDRESS, SHIP_TO_DIFFERENT_ADDRESS, SHIP_TO_STORE, DIGITAL_GOODS, TRAVEL_AND_EVENT_TICKETS,'
          + ` OTHER; actual: ${options.orderItemDetails.shippingIndicator})`,
      });
    }
    return invalidFields;
  };

  private static runPurchasedGiftCardDetailsValidation = (options: ThreeDSv2Options): FieldError[] => {
    const invalidFields = new Array<FieldError>();
    if (!BasicValidation.isProvided(options.purchasedGiftCardDetails)) {
      return invalidFields;
    }
    if (!BasicValidation.isObject(options.purchasedGiftCardDetails)) {
      invalidFields.push({
        field: 'threeDS.purchasedGiftCardDetails',
        message: 'should be object',
      });
      return invalidFields;
    }
    if (
      BasicValidation.isProvided(options.purchasedGiftCardDetails.amount)
      && !BasicValidation.isNumberInRange(options.purchasedGiftCardDetails.amount, 0, 99999999999)
    ) {
      invalidFields.push({
        field: 'threeDS.purchasedGiftCardDetails.amount',
        message: 'has to be a number between 0 and 99999999999',
      });
    }

    if (
      BasicValidation.isProvided(options.purchasedGiftCardDetails.count)
      && !BasicValidation.isNumberInRange(options.purchasedGiftCardDetails.count, 0, 99)
    ) {
      invalidFields.push({
        field: 'threeDS.purchasedGiftCardDetails.count',
        message: 'has to be a number between 0 and 99',
      });
    }

    if (
      BasicValidation.isProvided(options.purchasedGiftCardDetails.currency)
      && !BasicValidation.isCurrencyValid(options.purchasedGiftCardDetails.currency)
    ) {
      invalidFields.push({
        field: 'threeDS.purchasedGiftCardDetails.currency',
        message: 'should be a valid currency',
      });
    }
    return invalidFields;
  };

  private static isFrequencyValid = (value: number): boolean =>
    BasicValidation.isNumberInRange(value, 0, 9999);

  private static isEmailValid = (value: string): boolean => {
    const emailExpression = /^[a-zA-Z0-9]\w*?([.+-]\w+)*@\w+(?:[.-]\w+)*(?:\.[a-zA-Z]{2,15})$/;

    return !BasicValidation.isStringInvalid(value, 240) && emailExpression.test(value);
  };

  private static isMessageNonPayment = (value: string): boolean =>
    ThreeDSv2Validation.isMessageCategoryValid(value) && value === 'NON_PAYMENT';
}

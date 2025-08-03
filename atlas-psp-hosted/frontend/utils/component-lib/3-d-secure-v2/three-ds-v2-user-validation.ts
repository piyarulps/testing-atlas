import { BasicValidation } from '../basic-validation';
import { FieldError } from '../errors/field-error';
import { UserAccountDetails } from './three-ds-v2-validation';

export class ThreeDSv2UserValidation {
  private static readonly changedRangeValues: Array<string> = [
    'DURING_TRANSACTION',
    'LESS_THAN_THIRTY_DAYS',
    'THIRTY_TO_SIXTY_DAYS',
    'MORE_THAN_SIXTY_DAYS',
  ];

  private static readonly createdRangeValues: Array<string> = [
    'NO_ACCOUNT',
    'DURING_TRANSACTION',
    'LESS_THAN_THIRTY_DAYS',
    'THIRTY_TO_SIXTY_DAYS',
    'MORE_THAN_SIXTY_DAYS',
  ];

  private static readonly passwordChangedRangeValues: Array<string> = [
    'NO_CHANGE',
    'DURING_TRANSACTION',
    'LESS_THAN_THIRTY_DAYS',
    'THIRTY_TO_SIXTY_DAYS',
    'MORE_THAN_SIXTY_DAYS',
  ];

  private static readonly initialUsageRangeValues: Array<string> = [
    'CURRENT_TRANSACTION',
    'LESS_THAN_THIRTY_DAYS',
    'THIRTY_TO_SIXTY_DAYS',
    'MORE_THAN_SIXTY_DAYS',
  ];

  private static readonly authentionMethodValues: Array<string> = [
    'NO_LOGIN',
    'INTERNAL_CREDENTIALS',
    'FEDERATED_ID',
    'ISSUER_CREDENTIALS',
    'THIRD_PARTY_AUTHENTICATION',
    'FIDO_AUTHENTICATOR',
  ];

  private static readonly threeDsAuthenticationMethods: Array<string> = [
    'FRICTIONLESS_AUTHENTICATION',
    'ACS_CHALLENGE',
    'AVS_VERIFIED',
    'OTHER_ISSUER_METHOD',
  ];

  public static runUserAccountDetails = (userAccountDetails: UserAccountDetails): FieldError[] => {
    const invalidFields = new Array<FieldError>();
    if (!BasicValidation.isObject(userAccountDetails)) {
      invalidFields.push({ field: 'threeDS.userAccountDetails', message: 'should be object' });
      return invalidFields;
    }
    if (!BasicValidation.isOptionalNumberInRange(userAccountDetails.addCardAttemptsForLastDay, 0, 999)) {
      invalidFields.push({
        field: 'threeDS.userAccountDetails.addCardAttemptsForLastDay',
        message: 'must be greater than or equal to 0 and less than or equal to 999',
      });
    }
    if (!BasicValidation.isOptionalDateValid(userAccountDetails.changedDate)) {
      invalidFields.push({
        field: 'threeDS.userAccountDetails.changedDate',
        message: 'should be a valid ISO 8601 date format YYYY-MM-DD',
      });
    }
    if (
      !BasicValidation.isOptionalArrayElement(
        ThreeDSv2UserValidation.changedRangeValues,
        userAccountDetails.changedRange,
      )
    ) {
      invalidFields.push({
        field: 'threeDS.userAccountDetails.changedRange',
        message:
          "doesn't match any of the predefined values (possible: DURING_TRANSACTION, LESS_THAN_THIRTY_DAYS, "
          + `THIRTY_TO_SIXTY_DAYS, MORE_THAN_SIXTY_DAYS; actual: ${userAccountDetails.changedRange})`,
      });
    }
    if (!BasicValidation.isOptionalDateValid(userAccountDetails.createdDate)) {
      invalidFields.push({
        field: 'threeDS.userAccountDetails.createdDate',
        message: 'should be a valid ISO 8601 date format YYYY-MM-DD',
      });
    }
    if (
      !BasicValidation.isOptionalArrayElement(
        ThreeDSv2UserValidation.createdRangeValues,
        userAccountDetails.createdRange,
      )
    ) {
      invalidFields.push({
        field: 'threeDS.userAccountDetails.createdRange',
        message:
          "doesn't match any of the predefined values (possible: DURING_TRANSACTION, LESS_THAN_THIRTY_DAYS, "
          + `THIRTY_TO_SIXTY_DAYS, MORE_THAN_SIXTY_DAYS; actual: ${userAccountDetails.createdRange})`,
      });
    }
    if (!BasicValidation.isOptionalDateValid(userAccountDetails.passwordChangedDate)) {
      invalidFields.push({
        field: 'threeDS.userAccountDetails.passwordChangedDate',
        message: 'should be a valid ISO 8601 date format YYYY-MM-DD',
      });
    }
    if (
      !BasicValidation.isOptionalArrayElement(
        ThreeDSv2UserValidation.passwordChangedRangeValues,
        userAccountDetails.passwordChangedRange,
      )
    ) {
      invalidFields.push({
        field: 'threeDS.userAccountDetails.passwordChangedRange',
        message:
          "doesn't match any of the predefined values (possible: NO_CHANGE, DURING_TRANSACTION, "
          + 'LESS_THAN_THIRTY_DAYS, THIRTY_TO_SIXTY_DAYS, MORE_THAN_SIXTY_DAYS; '
          + `actual: ${userAccountDetails.passwordChangedRange})`,
      });
    }
    if (!BasicValidation.isOptionalNumberInRange(userAccountDetails.totalPurchasesSixMonthCount, 0, 9999)) {
      invalidFields.push({
        field: 'threeDS.userAccountDetails.totalPurchasesSixMonthCount',
        message: 'must be greater than or equal to 0 and less than or equal to 9999',
      });
    }
    if (!BasicValidation.isOptionalNumberInRange(userAccountDetails.transactionCountForPreviousDay, 0, 999)) {
      invalidFields.push({
        field: 'threeDS.userAccountDetails.transactionCountForPreviousDay',
        message: 'must be greater than or equal to 0 and less than or equal to 999',
      });
    }
    if (!BasicValidation.isOptionalNumberInRange(userAccountDetails.transactionCountForPreviousYear, 0, 999)) {
      invalidFields.push({
        field: 'threeDS.userAccountDetails.transactionCountForPreviousYear',
        message: 'must be greater than or equal to 0 and less than or equal to 999',
      });
    }
    if (!BasicValidation.isOptionalBoolean(userAccountDetails.suspiciousAccountActivity)) {
      invalidFields.push({
        field: 'threeDS.userAccountDetails.suspiciousAccountActivity',
        message: 'should be a valid boolean',
      });
    }
    invalidFields.push(...ThreeDSv2UserValidation.runThreeDsShippingDetailsUsageValidation(userAccountDetails));
    invalidFields.push(...ThreeDSv2UserValidation.runPaymentAccountDetailsValidation(userAccountDetails));
    invalidFields.push(...ThreeDSv2UserValidation.runUserLoginValidation(userAccountDetails));
    invalidFields.push(...ThreeDSv2UserValidation.runTravelDetailsValidation(userAccountDetails));
    invalidFields.push(...ThreeDSv2UserValidation.runPriorThreeDSAuthenticationValidation(userAccountDetails));
    return invalidFields;
  };

  private static runThreeDsShippingDetailsUsageValidation = (userAccountDetails: UserAccountDetails): FieldError[] => {
    const invalidFields = new Array<FieldError>();
    if (!BasicValidation.isProvided(userAccountDetails.shippingDetailsUsage)) {
      return invalidFields;
    }
    if (!BasicValidation.isObject(userAccountDetails.shippingDetailsUsage)) {
      invalidFields.push({
        field: 'threeDS.userAccountDetails.shippingDetailsUsage',
        message: 'should be object',
      });
      return invalidFields;
    }
    if (!BasicValidation.isOptionalDateValid(userAccountDetails.shippingDetailsUsage.initialUsageDate)) {
      invalidFields.push({
        field: 'threeDS.userAccountDetails.shippingDetailsUsage.initialUsageDate',
        message: 'should be a valid ISO 8601 date format YYYY-MM-DD',
      });
    }
    if (
      !BasicValidation.isOptionalArrayElement(
        ThreeDSv2UserValidation.initialUsageRangeValues,
        userAccountDetails.shippingDetailsUsage.initialUsageRange,
      )
    ) {
      invalidFields.push({
        field: 'threeDS.userAccountDetails.shippingDetailsUsage.initialUsageRange',
        message:
          "doesn't match any of the predefined values (possible: CURRENT_TRANSACTION, LESS_THAN_THIRTY_DAYS, "
          + 'THIRTY_TO_SIXTY_DAYS, MORE_THAN_SIXTY_DAYS; actual: '
          + `${userAccountDetails.shippingDetailsUsage.initialUsageRange})`,
      });
    }
    if (!BasicValidation.isOptionalBoolean(userAccountDetails.shippingDetailsUsage.cardHolderNameMatch)) {
      invalidFields.push({
        field: 'threeDS.userAccountDetails.shippingDetailsUsage.cardHolderNameMatch',
        message: 'should be a valid boolean',
      });
    }
    return invalidFields;
  };

  private static runPaymentAccountDetailsValidation = (userAccountDetails: UserAccountDetails): FieldError[] => {
    const invalidFields = new Array<FieldError>();
    if (!BasicValidation.isProvided(userAccountDetails.paymentAccountDetails)) {
      return invalidFields;
    }
    if (!BasicValidation.isObject(userAccountDetails.paymentAccountDetails)) {
      invalidFields.push({
        field: 'threeDS.userAccountDetails.paymentAccountDetails',
        message: 'should be object',
      });
      return invalidFields;
    }
    if (
      !BasicValidation.isOptionalArrayElement(
        ThreeDSv2UserValidation.createdRangeValues,
        userAccountDetails.paymentAccountDetails.createdRange,
      )
    ) {
      invalidFields.push({
        field: 'threeDS.userAccountDetails.paymentAccountDetails.createdRange',
        message:
          "doesn't match any of the predefined values (possible: NO_ACCOUNT, DURING_TRANSACTION, "
          + 'LESS_THAN_THIRTY_DAYS, THIRTY_TO_SIXTY_DAYS, MORE_THAN_SIXTY_DAYS; '
          + `actual: ${userAccountDetails.paymentAccountDetails.createdRange})`,
      });
    }
    if (!BasicValidation.isOptionalDateValid(userAccountDetails.paymentAccountDetails.createdDate)) {
      invalidFields.push({
        field: 'threeDS.userAccountDetails.paymentAccountDetails.createdDate',
        message: 'should be a valid ISO 8601 date format YYYY-MM-DD',
      });
    }
    return invalidFields;
  };

  private static runUserLoginValidation = (userAccountDetails: UserAccountDetails): FieldError[] => {
    const invalidFields = new Array<FieldError>();
    if (!BasicValidation.isProvided(userAccountDetails.userLogin)) {
      return invalidFields;
    }
    if (!BasicValidation.isObject(userAccountDetails.userLogin)) {
      invalidFields.push({
        field: 'threeDS.userAccountDetails.userLogin',
        message: 'should be object',
      });
      return invalidFields;
    }
    if (
      BasicValidation.isProvided(userAccountDetails.userLogin.data)
      && BasicValidation.isStringInvalid(userAccountDetails.userLogin.data, 2048)
    ) {
      invalidFields.push({
        field: 'threeDS.userAccountDetails.userLogin.data',
        message: 'should be string with size must be between 0 and 2048',
      });
    }
    if (
      !BasicValidation.isOptionalArrayElement(
        ThreeDSv2UserValidation.authentionMethodValues,
        userAccountDetails.userLogin.authenticationMethod,
      )
    ) {
      invalidFields.push({
        field: 'threeDS.userAccountDetails.userLogin.authenticationMethod',
        message:
          "doesn't match any of the predefined values (possible: NO_LOGIN, INTERNAL_CREDENTIALS, FEDERATED_ID, "
          + 'ISSUER_CREDENTIALS, THIRD_PARTY_AUTHENTICATION, FIDO_AUTHENTICATOR; '
          + `actual: ${userAccountDetails.userLogin.authenticationMethod})`,
      });
    }
    if (!BasicValidation.isDateTimeValid(userAccountDetails.userLogin.time)) {
      invalidFields.push({
        field: 'threeDS.userAccountDetails.userLogin.time',
        message: 'should be a valid ISO 8601 date time format, i.e., YYYY-MM-DDTHH:MM:SSZ',
      });
    }
    return invalidFields;
  };

  private static runTravelDetailsValidation = (userAccountDetails: UserAccountDetails): FieldError[] => {
    const invalidFields = new Array<FieldError>();
    if (!BasicValidation.isProvided(userAccountDetails.travelDetails)) {
      return invalidFields;
    }
    if (!BasicValidation.isObject(userAccountDetails.travelDetails)) {
      invalidFields.push({
        field: 'threeDS.userAccountDetails.travelDetails',
        message: 'should be object',
      });
      return invalidFields;
    }
    if (!BasicValidation.isOptionalDateValid(userAccountDetails.travelDetails.departureDate)) {
      invalidFields.push({
        field: 'threeDS.userAccountDetails.travelDetails.departureDate',
        message: 'should be a valid ISO 8601 date format YYYY-MM-DD',
      });
    }
    if (
      BasicValidation.isProvided(userAccountDetails.travelDetails.passengerFirstName)
      && BasicValidation.isStringInvalid(userAccountDetails.travelDetails.passengerFirstName, 99)
    ) {
      invalidFields.push({
        field: 'threeDS.userAccountDetails.travelDetails.passengerFirstName',
        message: 'should be string with size must be between 0 and 99',
      });
    }
    if (
      BasicValidation.isProvided(userAccountDetails.travelDetails.passengerLastName)
      && BasicValidation.isStringInvalid(userAccountDetails.travelDetails.passengerLastName, 99)
    ) {
      invalidFields.push({
        field: 'threeDS.userAccountDetails.travelDetails.passengerLastName',
        message: 'should be string with size must be between 0 and 99',
      });
    }
    if (
      BasicValidation.isProvided(userAccountDetails.travelDetails.origin)
      && BasicValidation.isStringInvalid(userAccountDetails.travelDetails.origin, 5)
    ) {
      invalidFields.push({
        field: 'threeDS.userAccountDetails.travelDetails.origin',
        message: 'should be string with size must be between 0 and 5',
      });
    }
    if (
      BasicValidation.isProvided(userAccountDetails.travelDetails.destination)
      && BasicValidation.isStringInvalid(userAccountDetails.travelDetails.destination, 5)
    ) {
      invalidFields.push({
        field: 'threeDS.userAccountDetails.travelDetails.destination',
        message: 'should be string with size must be between 0 and 5',
      });
    }
    if (
      BasicValidation.isProvided(userAccountDetails.travelDetails.airlineCarrier)
      && BasicValidation.isStringInvalid(userAccountDetails.travelDetails.airlineCarrier, 256)
    ) {
      invalidFields.push({
        field: 'threeDS.userAccountDetails.travelDetails.airlineCarrier',
        message: 'should be string with size must be between 0 and 256',
      });
    }
    if (!BasicValidation.isOptionalBoolean(userAccountDetails.travelDetails.isAirTravel)) {
      invalidFields.push({
        field: 'threeDS.userAccountDetails.travelDetails.isAirTravel',
        message: 'should be a valid boolean',
      });
    }
    return invalidFields;
  };

  private static runPriorThreeDSAuthenticationValidation = (userAccountDetails: UserAccountDetails): FieldError[] => {
    const invalidFields = new Array<FieldError>();
    if (!BasicValidation.isProvided(userAccountDetails.priorThreeDSAuthentication)) {
      return invalidFields;
    }
    if (!BasicValidation.isObject(userAccountDetails.priorThreeDSAuthentication)) {
      invalidFields.push({
        field: 'threeDS.userAccountDetails.priorThreeDSAuthentication',
        message: 'should be object',
      });
      return invalidFields;
    }
    if (
      BasicValidation.isProvided(userAccountDetails.priorThreeDSAuthentication.data)
      && BasicValidation.isStringInvalid(userAccountDetails.priorThreeDSAuthentication.data, 2048)
    ) {
      invalidFields.push({
        field: 'threeDS.userAccountDetails.priorThreeDSAuthentication.data',
        message: 'should be string with size must be between 0 and 2048',
      });
    }
    if (
      !BasicValidation.isOptionalArrayElement(
        ThreeDSv2UserValidation.threeDsAuthenticationMethods,
        userAccountDetails.priorThreeDSAuthentication.method,
      )
    ) {
      invalidFields.push({
        field: 'threeDS.userAccountDetails.priorThreeDSAuthentication.method',
        message:
          "doesn't match any of the predefined values (possible: FRICTIONLESS_AUTHENTICATION, ACS_CHALLENGE, "
          + `AVS_VERIFIED, OTHER_ISSUER_METHOD; actual: ${userAccountDetails.priorThreeDSAuthentication.method})`,
      });
    }
    if (
      BasicValidation.isProvided(userAccountDetails.priorThreeDSAuthentication.id)
      && BasicValidation.isStringInvalid(userAccountDetails.priorThreeDSAuthentication.id, 36)
    ) {
      invalidFields.push({
        field: 'threeDS.userAccountDetails.priorThreeDSAuthentication.id',
        message: 'should be string with size must be between 0 and 36',
      });
    }
    if (
      BasicValidation.isProvided(userAccountDetails.priorThreeDSAuthentication.time)
      && !BasicValidation.isDateTimeValid(userAccountDetails.priorThreeDSAuthentication.time)
    ) {
      invalidFields.push({
        field: 'threeDS.userAccountDetails.priorThreeDSAuthentication.time',
        message: 'should be a valid ISO 8601 date time format, i.e., YYYY-MM-DDTHH:MM:SSZ',
      });
    }
    return invalidFields;
  };
}

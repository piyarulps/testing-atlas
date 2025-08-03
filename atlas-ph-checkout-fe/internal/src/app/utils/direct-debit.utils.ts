import { FormGroup, ValidatorFn, Validators } from '@angular/forms';
import { SavedPaymentHandle } from '../services/customer-saved-details.service';

export const DIRECT_DEBIT_FIELDS: { [key: string]: string[] } = {
  ACH: ['accountType', 'routingNumber'],
  EFT: ['transitNumber', 'institutionId']
};

export const DIRECT_DEBIT_VALIDATORS: {
  [key: string]: { [key: string]: ValidatorFn[] };
} = {
  ACH: {
    accountNumber: [
      Validators.required,
      Validators.minLength(4),
      Validators.maxLength(17),
      Validators.pattern('[0-9 ]*')
    ],
    accountHolderName: [
      Validators.required,
      Validators.maxLength(22),
      Validators.pattern('^([A-Za-z]+ )+[A-Za-z]+$|^[A-Za-z]+$')
    ],
    accountType: [Validators.required],
    routingNumber: [
      Validators.required,
      Validators.minLength(9),
      Validators.maxLength(9),
      Validators.pattern('[0-9]*')
    ]
  },
  EFT: {
    accountNumber: [
      Validators.required,
      Validators.minLength(4),
      Validators.maxLength(12),
      Validators.pattern('[0-9 ]*')
    ],
    accountHolderName: [
      Validators.required,
      Validators.maxLength(30),
      Validators.pattern('^([A-Za-z]+ )+[A-Za-z]+$|^[A-Za-z]+$')
    ],
    transitNumber: [
      Validators.required,
      Validators.minLength(5),
      Validators.maxLength(5),
      Validators.pattern('[0-9]*')
    ],
    institutionId: [
      Validators.required,
      Validators.minLength(3),
      Validators.maxLength(3),
      Validators.pattern('[0-9]*')
    ]
  }
};

export function getAllDirectDebitPaymentMethods() {
  let paymentMethods = [];
  for (let key in DIRECT_DEBIT_FIELDS) {
    paymentMethods.push(key);
  }
  return paymentMethods;
}

export function processSavedAccounts(
  paymentHandles: SavedPaymentHandle[],
  paymentMethod: string
): SavedPaymentHandle[] {
  let result = [];
  for (let paymentHandle of paymentHandles) {
    if (paymentHandle.paymentType === paymentMethod) {
      result.push(paymentHandle);
    }
  }
  return result;
}

export function getPayloadData(
  paymentMethod: string,
  accountForm: FormGroup,
  directDebitFields: string[],
  isEditFlow: boolean
) {
  let payload: any = {};
  payload[paymentMethod.toLowerCase()] = {
    accountNumber: isEditFlow
      ? undefined
      : accountForm.get('accountNumber').value,
    accountHolderName: accountForm.get('accountHolderName').value
  };
  let paymentMethodObj = payload[paymentMethod.toLowerCase()];
  directDebitFields.forEach((field) => {
    paymentMethodObj[field] = accountForm.get(field).value;
  });
  updateAdditionalPayloadDetails(payload, paymentMethod);
  return payload;
}

export function updateAdditionalPayloadDetails(
  payload: any,
  paymentMethod: string
) {
  payload.paymentType = paymentMethod;
  if (paymentMethod === 'ACH') {
    if (payload.ach === undefined) {
      payload.ach = {};
    }
    payload.ach.payMethod = 'WEB';
  }
  return payload;
}

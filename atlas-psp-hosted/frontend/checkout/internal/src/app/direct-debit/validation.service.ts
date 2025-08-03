import { Injectable } from '@angular/core';
import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { Route } from 'internal/src/app/routing/routing';

const ACCOUNT_DETAILS_FIELDS: string[] = [
  'account-holder-name',
  'account-number',
  'institution-id',
  'transit-number',
  'routing-number',
  'account-type',
];
const BILLING_ADDRESS_FORM_FIELDS: string[] = ['city', 'street', 'zip'];

@Injectable()
export class ValidationService {
  constructor(private navigationService: NavigationService) {}

  handleInvalidFieldsStateChange = (fields: string[]): void => {
    const accountDetailsInvalidFields: string[] = this.getInvalidFields(fields, ACCOUNT_DETAILS_FIELDS);
    const billingAddressInvalidFields: string[] = this.getInvalidFields(fields, BILLING_ADDRESS_FORM_FIELDS);
    this.setInvalidFieldClass(accountDetailsInvalidFields);
    if (billingAddressInvalidFields.length) {
      this.navigationService.navigate(Route.DIRECT_DEBIT_BILLING_ADDRESS).then((result: boolean) => {
        if (result) {
          this.setInvalidFieldClass(billingAddressInvalidFields);
        }
        return result;
      });
    }
  };

  areFieldsValid = (formElementId: string): boolean => {
    const formElement: HTMLElement = document.getElementById(formElementId);
    if (formElement.querySelectorAll('.ng-valid').length === formElement.querySelectorAll('input, select').length) {
      return true;
    }
    this.markEmptyFieldsAsInvalid(formElement);
    return false;
  };

  private getInvalidFields = (allInvalidFields: string[], formFields: string[]): string[] =>
    allInvalidFields.filter((field: string) =>
      formFields.indexOf(field) !== -1);

  private markEmptyFieldsAsInvalid = (formElement: Element): void => {
    for (const field of formElement.querySelectorAll('.empty') as any) {
      field.classList.add('ng-dirty');
    }
  };

  private setInvalidFieldClass = (fields: string[]): void => {
    fields.forEach((field: string) => {
      const fieldElement: HTMLElement = document.getElementById(field);
      fieldElement.classList.remove('ng-valid');
      fieldElement.classList.add('ng-invalid');
      fieldElement.classList.add('ng-dirty');
    });
  };
}

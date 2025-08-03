import { AbstractControl, FormGroup } from '@angular/forms';

export class CardInputErrorUtil {
  static getFieldName(field: string) {
    if (field === 'cardHolderName') {
      return 'Name';
    }
    if (field === 'cardNumber') {
      return 'Card number';
    }
    if (field === 'expiryDate') {
      return 'Expiry date';
    }
    if (field === 'cvv') {
      return 'CVV';
    } else {
      return null;
    }
  }

  static getControlName(control: AbstractControl): string {
    let controlName = null;
    if (!control) {
      return controlName;
    }
    let parent = control['_parent'];

    if (parent instanceof FormGroup) {
      Object.keys(parent.controls).forEach((name) => {
        if (control === parent.controls[name]) {
          controlName = name;
        }
      });
    }
    return controlName;
  }
}

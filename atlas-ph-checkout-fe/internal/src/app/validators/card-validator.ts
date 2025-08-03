import { FormControl } from '@angular/forms';
import { CardBrandUtil } from '../utils/card-brand.util';

export class CardValidator {
  static expiryDateValid(control: FormControl) {
    const date = control.value.replace(' / ', '');
    let month = date.substring(0, 2);
    let year = '20' + date.substring(2, 4);
    const currentYear = parseInt(new Date().getFullYear().toString(), 10);
    const currentMonth = new Date().getMonth();
    if (parseInt(month, 10) <= 0 || parseInt(month, 10) > 12) {
      return { month: 'Invalid month' };
    }
    if (parseInt(year, 10) < currentYear) {
      return { year: 'Invalid year' };
    }
    if (
      parseInt(year, 10) === currentYear &&
      parseInt(month, 10) < currentMonth + 1
    ) {
      return { month: 'Previous dates not accepted.' };
    }
    return null;
  }

  static checkCardLuhnAlgorithm(control: FormControl) {
    let cardNo = control.value;
    cardNo = cardNo.replace(/ /g, '');
    if (cardNo && cardNo.length > 0) {
      const regex = /^[0-9]*$/;
      if (!regex.test(cardNo)) {
        return { customError: 'Only digits are valid' };
      }
      const lastDigit = parseInt(cardNo[cardNo.length - 1], 10);
      const subCardNo = cardNo
        .substring(0, cardNo.length - 1)
        .split('')
        .reverse()
        .join('')
        .split('');
      const subCardIntegers = new Array(cardNo.length - 1);
      for (let index = 0; index < subCardNo.length; index++) {
        subCardIntegers[index] = parseInt(subCardNo[index], 10);
      }
      for (let index = 0; index < subCardIntegers.length; index += 2) {
        subCardIntegers[index] *= 2;
        if (subCardIntegers[index] > 9) {
          subCardIntegers[index] -= 9;
        }
      }
      let sum = 0;
      for (const no of subCardIntegers) {
        sum += no;
      }
      const checkDigit = (10 - (sum % 10)) % 10;
      if (checkDigit !== lastDigit) {
        return { customError: 'Please enter a valid card number' };
      }
    }
    return null;
  }

  // Validator to only allow VISA or MasterCard Card Numbers
  static checkValidCard(control: FormControl) {
    let cardNo = control.value;
    cardNo = cardNo.replace(/ /g, '');
    if (cardNo && cardNo.length > 0) {
      if (
        !(
          CardBrandUtil.isVisa(cardNo) ||
          CardBrandUtil.isMasterCard(cardNo) ||
          CardBrandUtil.isMaestro(cardNo) ||
          CardBrandUtil.isDiscover(cardNo) ||
          CardBrandUtil.isAmex(cardNo)
        )
      ) {
        return {
          customError:
            'Only VISA, MasterCard, Amex and Discover Cards are supported.'
        };
      }
    }
    return null;
  }
}

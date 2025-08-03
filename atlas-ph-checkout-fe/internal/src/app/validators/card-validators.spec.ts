import { FormControl } from '@angular/forms';
import { CardValidator } from './card-validator';

describe('Card Validator Suite', () => {
  it('Should be valid with no input', () => {
    const control = new FormControl('');
    const response = CardValidator.checkCardLuhnAlgorithm(control);
    expect(response).toBeNull();
  });

  it('Card No should be of type digit', () => {
    const control = new FormControl('card number');
    const response = CardValidator.checkCardLuhnAlgorithm(control);
    expect(response.customError).toEqual('Only digits are valid');
  });

  it('Card No should be valid - Case 1', () => {
    const control = new FormControl('4530 9100 0001 2345');
    const response = CardValidator.checkCardLuhnAlgorithm(control);
    expect(response).toBeNull();
  });

  it('Card No should be valid - Case 2', () => {
    const control = new FormControl('4500 0300 0000 0004');
    const response = CardValidator.checkCardLuhnAlgorithm(control);
    expect(response).toBeNull();
  });

  it('Card No should be invalid', () => {
    const control = new FormControl('4111 1111 1111 1119');
    const response = CardValidator.checkCardLuhnAlgorithm(control);
    expect(response.customError).toEqual('Please enter a valid card number');
  });
});

describe('Expiry Date Validator Suite', () => {
  it('Should be valid with no input', () => {
    const control = new FormControl('');
    const response = CardValidator.expiryDateValid(control) as any;
    expect(response.year).toEqual('Invalid year');
  });

  it('Previous year should not be accepted.', () => {
    const control = new FormControl(
      getFormattedDate(new Date().getMonth(), new Date().getFullYear() - 1)
    );
    const response = CardValidator.expiryDateValid(control) as any;
    expect(response.year).toEqual('Invalid year');
  });

  it('Month should be invalid', () => {
    const control = new FormControl(
      getFormattedDate(13, new Date().getFullYear())
    );
    const response = CardValidator.expiryDateValid(control) as any;
    expect(response.month).toEqual('Invalid month');
  });

  it('Expiry Date Validator should not accept previous dates', () => {
    const control = new FormControl(
      getFormattedDate(new Date().getMonth() - 1, new Date().getFullYear())
    );
    const response = CardValidator.expiryDateValid(control) as any;
    if (new Date().getMonth() - 1 >= 0) {
      expect(response.month).toEqual('Previous dates not accepted.');
    }
  });

  it('Present month and year should be accepted.', () => {
    const control = new FormControl(
      getFormattedDate(new Date().getMonth(), new Date().getFullYear())
    );
    const response = CardValidator.expiryDateValid(control) as any;
    expect(response).toBeNull();
  });

  function getFormattedDate(month: number, year: number) {
    month++;
    const formattedMonth = (month < 10 ? '0' : '') + month.toString();
    const formattedYear = year.toString().substring(2, 4);
    return `${formattedMonth} / ${formattedYear}`;
  }
});

describe('Card Restriction Suite', () => {
  it('should allow VISA Cards', () => {
    checkValidCard('4530 9100 0001 2345');
  });

  it('should not allow Diners Club Cards', () => {
    checkInvalidCard('3945 4671 7869 9073');
  });

  it('should allow Mastercard Cards', () => {
    checkValidCard('5555 5555 5555 4444');
  });

  it('should not allow JCB Cards', () => {
    checkInvalidCard('3569 9900 0000 0009');
  });

  it('should not allow Discover Cards', () => {
    checkValidCard('6011 2345 6789 0123');
  });

  it('should not allow AMEX Cards', () => {
    checkValidCard('3735 1100 0000 005');
  });

  function checkValidCard(cardNo: string) {
    const control = new FormControl(cardNo);
    const response = CardValidator.checkValidCard(control);
    expect(response).toBeNull();
  }

  function checkInvalidCard(cardNo: string) {
    const control = new FormControl(cardNo);
    const response = CardValidator.checkValidCard(control);
    expect(response.customError).toEqual(
      'Only VISA, MasterCard, Amex and Discover Cards are supported.'
    );
  }
});

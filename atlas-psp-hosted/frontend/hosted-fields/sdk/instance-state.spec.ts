import { FieldType } from 'common/field-type';
import { InstanceState } from 'sdk/instance-state';

describe('[UNIT TEST] Adding fields.', () => {
  it('should return field after it has been added', () => {
    const state = new InstanceState();

    state.addField(FieldType.Cvv);
    state.addField(FieldType.ExpiryMonth);
    state.addField(FieldType.ExpiryYear);

    expect(state.forField(FieldType.Cvv)).toBeDefined();
    expect(state.forField(FieldType.Cvv).getFieldType()).toEqual(FieldType.Cvv);

    expect(state.forField(FieldType.ExpiryMonth)).toBeDefined();
    expect(state.forField(FieldType.ExpiryMonth).getFieldType()).toEqual(FieldType.ExpiryMonth);

    expect(state.forField(FieldType.ExpiryYear)).toBeDefined();
    expect(state.forField(FieldType.ExpiryYear).getFieldType()).toEqual(FieldType.ExpiryYear);

    expect(state.forField(FieldType.CardNumber)).toBeUndefined();
    expect(state.forField(FieldType.ExpiryDate)).toBeUndefined();
  });
});

describe('State functions', () => {
  let state: InstanceState;

  beforeEach(() => {
    state = new InstanceState();
    state.addField(FieldType.CardNumber);
    state.addField(FieldType.Cvv);
    state.addField(FieldType.ExpiryDate);
  });

  describe('getCardBrand', () => {
    it('should return correct brand', () => {
      state.forField(FieldType.CardNumber).cardBrand = 'Diners';

      const cardBrand = state.getCardBrand();

      expect(cardBrand).toEqual('Diners');
    });

    it('should return undefined given there is no cardBrand', () => {
      const cardBrand = state.getCardBrand();

      expect(cardBrand).toBeUndefined();
    });
  });

  describe('areAllFieldsValid', () => {
    it('should return true given all fields are valid', () => {
      state.forField(FieldType.Cvv).isValid = true;
      state.forField(FieldType.CardNumber).isValid = true;
      state.forField(FieldType.ExpiryDate).isValid = true;

      expect(state.areAllFieldsValid()).toBeTruthy();
    });

    it('should return false given there is at least one invalid field', () => {
      state.forField(FieldType.Cvv).isValid = false;
      state.forField(FieldType.CardNumber).isValid = true;
      state.forField(FieldType.ExpiryDate).isValid = true;

      expect(state.areAllFieldsValid()).toBeFalsy();
    });
  });
});

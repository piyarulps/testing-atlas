import { FormControl, FormGroup } from '@angular/forms';

import { EventService } from './event.service';
import { UtilService } from './util.service';
describe('UtilService', () => {
  let service: UtilService;

  beforeEach(() => {
    service = new UtilService(new EventService());
  });

  it('Clone method should create a new instance of an object', () => {
    const value = {
      name: 'test'
    };
    expect(service.clone(value)).not.toBe(value);
  });

  it('should check for null or empty string', () => {
    expect(service.isNullOrEmpty(undefined)).toEqual(true);
    expect(service.isNullOrEmpty(null)).toEqual(true);
    expect(service.isNullOrEmpty('')).toEqual(true);
    expect(service.isNullOrEmpty('test string')).toEqual(false);
  });

  it('markControlsAsDirty should mark controls as dirty', () => {
    let formGroup: FormGroup = new FormGroup({
      name: new FormControl(),
      age: new FormControl(),
      city: new FormControl()
    });
    service.markControlsAsDirty(formGroup);
    Object.keys(formGroup.controls).forEach((control) => {
      expect(formGroup.controls[control].dirty).toEqual(true);
    });
  });

  it('markControlsAsPristine should mark controls as dirty', () => {
    let formGroup: FormGroup = new FormGroup({
      name: new FormControl(),
      age: new FormControl(),
      city: new FormControl()
    });
    service.markControlsAsPristine(formGroup);
    Object.keys(formGroup.controls).forEach((control) => {
      expect(formGroup.controls[control].pristine).toEqual(true);
    });
  });

  it('extractErrorMsg method should convert error object into a error string in case of expected error format', () => {
    let error: any = {
      error: {
        error: {
          fieldErrors: [
            {
              error: 'field one value is invalid'
            }
          ]
        }
      }
    };
    expect(service.extractErrorMsg(error)).toEqual(
      error.error.error.fieldErrors[0].error
    );
    error = {
      error: {
        error: {
          message: 'Server Error',
          details: ['field two value is invalid']
        }
      }
    };
    expect(service.extractErrorMsg(error)).toEqual(
      `${error.error.error.details[0]}`
    );
  });

  it('extractErrorMsg method should return default error message incase unknown errors', () => {
    let error: any = {
      error: 'field one value is invalid'
    };
    expect(service.extractErrorMsg(error)).toEqual(
      'Something went wrong, please try again after some time'
    );
  });

  it('should convert seconds to correct time text', () => {
    expect(service.convertSecondsToMinutes(200)).toEqual('03 : 20');
    expect(service.convertSecondsToMinutes(3661)).toEqual('01 : 01 : 01');
  });

  it('should fetch english incase of invalid locale', () => {
    let lang = service.validateLanguage(undefined);
    expect(lang).toEqual('en_US');
  });

  it('should fetch locale incase of valid locale', () => {
    let lang = service.validateLanguage('fr');
    expect(lang).toEqual('fr');
  });
});

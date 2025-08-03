import { Injectable } from '@angular/core';
import { FormGroup, NgForm } from '@angular/forms';
import { ANALYTICS_ACCOUNT_IDS } from './../shared/constants';
import { EVENT_TYPES, EventService } from './event.service';

@Injectable()
export class UtilService {
  constructor(private eventService: EventService) {}

  cardsList: any = {
    mastercard: {
      name: 'mastercard',
      code: 'MC',
      src: 'assets/images/card-types/master-card.svg'
    },
    visa: {
      name: 'visa',
      code: 'VI',
      src: 'assets/images/card-types/visa.svg'
    },
    dinersclub: {
      name: 'dinersclub',
      code: 'DC',
      src: 'assets/images/card-types/dinners-club.svg'
    },
    americanexpress: {
      name: 'american express',
      code: 'AM',
      src: 'assets/images/card-types/american-express.svg'
    },
    discover: {
      name: 'discover',
      code: 'DI',
      src: 'assets/images/card-types/discover.svg'
    },
    jcb: {
      name: 'jcb',
      code: 'JC',
      src: 'assets/images/card-types/jcb.svg'
    },
    maestro: {
      name: 'maestro',
      code: 'MD',
      src: 'assets/images/card-types/maestro.svg'
    },
    visaelectron: {
      name: 'visaelectron',
      code: 'VE',
      src: 'assets/images/card-types/visaelectron.svg'
    }
  };

  clone(val: any) {
    return JSON.parse(JSON.stringify(val));
  }

  isNullOrEmpty(str: string) {
    if (typeof str === 'undefined' || str === null || str.length === 0) {
      return true;
    }
    return false;
  }

  markControlsAsDirty(form: NgForm | FormGroup) {
    Object.keys(form.controls).forEach((control) =>
      form.controls[control].markAsDirty()
    );
  }

  markControlsAsPristine(form: NgForm | FormGroup) {
    Object.keys(form.controls).forEach((control) =>
      form.controls[control].markAsPristine()
    );
  }

  extractErrorMsg(err: any): string {
    let errMsg =
      err instanceof Error
        ? err.message
        : 'Something went wrong, please try again after some time';
    err = err.error;

    if (err && err.error && Array.isArray(err.error.fieldErrors)) {
      errMsg = err.error.fieldErrors
        .map((fieldError: any) => {
          return fieldError.error;
        })
        .join(', ');
    } else if (err && err.error && Array.isArray(err.error.details)) {
      errMsg = err.error.details.filter((v: string) => v).join(', ');
    } else if (err && err.error && err.error.message) {
      errMsg = err.error.message;
    } else if (err && err.message) {
      errMsg = err.message;
    }
    return errMsg;
  }

  handleErrors(err: any) {
    const errMsg = this.extractErrorMsg(err);
    this.eventService.emit({
      type: EVENT_TYPES.SHOW_ALERT,
      data: {
        message: {
          type: 'error',
          text: errMsg
        }
      }
    });
  }

  filterOutNonNumbericKeys(event: KeyboardEvent) {
    const keyCode = event.keyCode || event.charCode || event.which;
    if (
      (!(
        (keyCode >= 48 && keyCode <= 57) ||
        (keyCode >= 96 && keyCode <= 105)
      ) &&
        [8, 37, 38, 39, 40, 46, 9, 13].indexOf(keyCode) === -1) ||
      event.shiftKey ||
      event.ctrlKey ||
      event.altKey
    ) {
      if (!(event.shiftKey && keyCode === 9)) {
        event.preventDefault();
        event.stopPropagation();
        return true;
      }
    }
    return false;
  }

  convertSecondsToMinutes(count: number): string {
    const hours = Math.floor(count / 3600);
    const minutes = Math.floor((count % 3600) / 60);
    const seconds = Math.floor((count % 3600) % 60);
    const hourText =
      hours.toString().length === 1 ? `0${hours}` : hours.toString();
    const minutesText =
      minutes.toString().length === 1 ? `0${minutes}` : minutes.toString();
    const secondsText =
      seconds.toString().length === 1 ? `0${seconds}` : seconds.toString();
    if (hours > 0) {
      return `${hourText} : ${minutesText} : ${secondsText}`;
    } else {
      return `${minutesText} : ${secondsText}`;
    }
  }

  extractQueryParamsFromUrl(url: string): { [key: string]: string } {
    const queryParamMap: { [key: string]: string } = {};
    url
      .split('?')[1]
      .split('&')
      .forEach((paramInfo) => {
        const paramName = paramInfo.split('=')[0];
        const paramValue = paramInfo.split('=')[1];
        if (!(paramName && paramValue)) {
          return;
        }
        queryParamMap[paramName] = paramValue;
      });
    return queryParamMap;
  }

  covertQueryParamsToQueryString(queryParams: {
    [key: string]: string;
  }): string {
    return Object.keys(queryParams)
      .map((queryParamName) => {
        return `${queryParamName}=${queryParams[queryParamName].toString()}`;
      })
      .join('&');
  }

  wkFix(wkscroll: boolean) {
    try {
      const root = document.documentElement;
      root.style.setProperty(
        '--wkscroll',
        wkscroll ? 'var(--wkscrollTouch)' : 'var(--wkscrollAuto)'
      );
    } catch (ex) {}
  }

  addDelimiterToAmount(amount: number = 0) {
    let formattedAmount = '';
    const centVal = amount.toString().split('.')[1];
    const cents = centVal && centVal.length === 1 ? `${centVal}0` : centVal;
    amount = parseInt(amount.toString().split('.')[0], 10);
    formattedAmount = amount
      .toString()
      .replace(/\D/g, '')
      .replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    formattedAmount = cents
      ? `${formattedAmount}.${cents}`
      : `${formattedAmount}.00`;
    return formattedAmount;
  }

  addDelimiterToButtonText(amount: string = '') {
    let amountText;
    let formattedAmount;
    amountText = amount.substr(1, amount.length);
    if (amountText) {
      formattedAmount = `${amount.substr(0, 1)}${amountText}`;
    }
    return formattedAmount;
  }

  validateLanguage(lang: string): string {
    const displayLang = typeof lang === 'undefined' ? 'en_US' : lang;
    return displayLang;
  }

  hexify(color: any) {
    const values = color
      .replace(/rgba?\(/, '')
      .replace(/\)/, '')
      .replace(/[\s+]/g, '')
      .split(',');
    const a = parseFloat(values[3] || 1),
      r = Math.floor(a * Number(values[0]) + (1 - a) * 255),
      g = Math.floor(a * Number(values[1]) + (1 - a) * 255),
      b = Math.floor(a * Number(values[2]) + (1 - a) * 255);
    return `#${('0' + r.toString(16)).slice(-2)}${('0' + g.toString(16)).slice(-2)}${('0' + b.toString(16)).slice(-2)}`;
  }
  hexToRGB(h: any, o: any) {
    let r, g, b;
    // 3 digits
    if (h.length === 4) {
      r = `0x${h[1] + h[1]}`;
      g = `0x${h[2] + h[2]}`;
      b = `0x${h[3] + h[3]}`;
      // 6 digits
    } else if (h.length === 7) {
      r = `0x${h[1] + h[2]}`;
      g = `0x${h[3] + h[4]}`;
      b = `0x${h[5] + h[6]}`;
    }
    return `rgba(${r}, ${g}, ${b}, ${o})`;
  }

  hexCodeWithOpacity(color: any, opacity: any) {
    return this.hexify(this.hexToRGB(color, opacity));
  }

  isEdgeBrowser() {
    return !(document as any).documentMode && !!(window as any).StyleMedia;
  }

  getAnalyticsAccountId() {
    return ANALYTICS_ACCOUNT_IDS[document.location.hostname];
  }
}

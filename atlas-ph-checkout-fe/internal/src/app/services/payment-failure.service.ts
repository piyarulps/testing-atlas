import { Injectable } from '@angular/core';

@Injectable()
export class PaymentFailureService {
  private _heading: string;

  get heading() {
    return this._heading;
  }

  set heading(heading: string) {
    this._heading = heading;
  }

  private _message: string;

  get message() {
    return this._message;
  }

  set message(message: string) {
    this._message = message;
  }
}

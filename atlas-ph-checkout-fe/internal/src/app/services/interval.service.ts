import { Injectable } from '@angular/core';

@Injectable()
export class IntervalService {
  private interval: any;

  setInterval(callback: () => void, time: number) {
    this.interval = setInterval(callback, time);
  }

  clearInterval() {
    clearInterval(this.interval);
  }
}

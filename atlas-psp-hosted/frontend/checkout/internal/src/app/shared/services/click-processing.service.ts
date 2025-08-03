import { Injectable } from '@angular/core';
import { Router } from '@angular/router';

@Injectable()
export class ClickProcessingService {
  private callbacks: { [key: string]: () => void } = {};

  constructor(private router: Router) {}

  processClick(): void {
    this.callbacks[this.router.url]();
  }

  onPayButtonClick(callback: () => void): void {
    this.callbacks[this.router.url] = callback;
  }
}

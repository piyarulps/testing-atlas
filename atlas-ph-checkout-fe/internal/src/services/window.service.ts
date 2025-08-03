import { Injectable } from '@angular/core';

@Injectable()
export class WindowService {
  private api: Window = window;

  get location(): Location {
    return this.api.location;
  }
}

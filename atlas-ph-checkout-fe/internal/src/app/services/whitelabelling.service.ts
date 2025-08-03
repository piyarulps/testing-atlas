import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';

import { ApiService } from './api.service';
import { ConfigService } from './config.service';
import { map } from 'rxjs/operators';

@Injectable()
export class WhitelabellingService {
  private whitelabelColors: Object;
  public getwhitelabelColors() {
    return this.whitelabelColors;
  }
  public setwhitelabelColors(value: Object) {
    this.whitelabelColors = value;
  }

  private customPaymentOptions: any[];
  public getCustomPaymentOptions() {
    return this.customPaymentOptions || [];
  }
  public setCustomPaymentOptions(value: any) {
    if (value && value.length) {
      value.forEach((method: any, i: any) => {
        method.type = 'custom';
        method.id = `custom${i}`;
      });
      this.customPaymentOptions = value;
    } else {
      this.customPaymentOptions = [];
    }
    this.customPaymentOptions = value;
  }

  private whitelabelImages: Object;
  public getwhitelabelImages() {
    return this.whitelabelImages;
  }
  public setwhitelabelImages(value: Object) {
    this.whitelabelImages = value;
  }

  private _whitelabelTheme: string;
  public getwhitelabelTheme(): string {
    return this._whitelabelTheme;
  }
  public setwhitelabelTheme(value: string) {
    this._whitelabelTheme = value;
  }

  private _whitelabelLoader: string;
  public getwhitelabelLoader(): Observable<string> {
    return of(this._whitelabelLoader);
  }
  public setwhitelabelLoader(value: string) {
    this._whitelabelLoader = value;
  }

  private _whitelabelContent: string;
  public getwhitelabelContent(): string {
    return this._whitelabelContent;
  }
  public setwhitelabelContent(value: string) {
    this._whitelabelContent = value;
  }

  private _whitelabelOffers: string;
  public getwhitelabelOffers(): string {
    return this._whitelabelOffers;
  }
  public setwhitelabelOffers(value: string) {
    this._whitelabelOffers = value;
  }

  private loaderSubject = new BehaviorSubject('paysafe');
  currentLoader = this.loaderSubject.asObservable();

  constructor(
    private apiService: ApiService,
    private configService: ConfigService
  ) {}

  getWhitelabellingConfig() {
    const url = this.configService.URLS.FETCH_WHITELABEL_CONFIG;

    return this.apiService.request({
      url,
      method: 'GET'
    })
      .pipe(
        map((result) => {
          if (result) {
            this.setCustomPaymentOptions(result.custompaymentoptions || []);
            this.setwhitelabelColors(result.colors || {});
            this.setwhitelabelImages(result.images || {});
            this.setwhitelabelContent(result.content || {});
            this.setwhitelabelOffers(result.offers || {});
            this.setwhitelabelLoader(result.images.loader || 'paysafe');
            this.changeLoader(result.images.loader);

            if (result.styling) {
              this.setwhitelabelTheme(result.styling.mode || 'light');
            }
          }
        })
      );
  }

  changeLoader(loader: string) {
    this.loaderSubject.next(loader);
  }
}

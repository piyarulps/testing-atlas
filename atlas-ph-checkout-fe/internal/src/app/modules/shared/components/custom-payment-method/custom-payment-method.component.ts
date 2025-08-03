import { Component, Input, OnInit } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';

import { ConfigService } from './../../../../services/config.service';

@Component({
  selector: 'app-custom-payment-method',
  templateUrl: 'custom-payment-method.component.html',
  styleUrls: ['custom-payment-method.component.scss']
})
export class CustomPaymentMethodComponent implements OnInit {
  loading: boolean = false;
  isMobileLayout: boolean;

  @Input()
  selectedPaymentMethod: any;

  constructor(
    private configService: ConfigService,
    private _sanitizer: DomSanitizer
  ) {}

  ngOnInit(): void {
    this.isMobileLayout = this.configService.getLayout() === 'mobile';
    if (this.selectedPaymentMethod) {
      this.selectedPaymentMethod.textToDisplay = this.selectedPaymentMethod
        .textToDisplay
        ? this._sanitizer.bypassSecurityTrustHtml(
            this.selectedPaymentMethod.textToDisplay
          )
        : '';
      this.loading = false;
    }
  }
}

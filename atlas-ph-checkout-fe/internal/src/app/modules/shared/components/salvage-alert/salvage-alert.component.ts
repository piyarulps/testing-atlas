import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

import { ConfigService } from '../../../../services/config.service';

@Component({
  selector: 'app-salvage-alert',
  templateUrl: './salvage-alert.component.html',
  styleUrls: ['./salvage-alert.component.scss']
})
export class SalvageAlertComponent implements OnInit {
  isMobileLayout: boolean = false;

  private sightlineTitle: string =
    'You can still use your card to make a deposit using Play+.' +
    ' Click Proceed with Play+ to continue with this transaction.';

  flowTypeMessagesMap = {
    sightline: {
      title: this.sightlineTitle,
      buttonTxt: `Proceed with Play+`
    },
    vippreferred: {
      title: `We recommend you use VIP Preferred as an alternate payment method to complete this transaction.`,
      buttonTxt: `Proceed with VIP Preferred`
    },
    skrill: {
      title: `We recommend you use Skrill as an alternate payment method to complete this transaction.`,
      buttonTxt: `Proceed with Skrill`
    },
    instantach: {
      title: `We recommend you use Instant ACH as an alternate payment method to complete this transaction.`,
      buttonTxt: `Proceed with Instant ACH`
    },
    paysafecash: {
      title: `We recommend you use Paysafecash as an alternate payment method to complete this transaction.`,
      buttonTxt: `Proceed with Paysafecash`
    },
    paysafecard: {
      title: `We recommend you use paysafecard as an alternate payment method to complete this transaction.`,
      buttonTxt: `Proceed with paysafecard`
    }
  };

  title: string;
  buttonTxt: string;

  @Input()
  salvageFlowType: string;

  @Output()
  cancel = new EventEmitter();

  @Output()
  ok = new EventEmitter();

  salvageFlowTypes = [
    'sightline',
    'vippreferred',
    'skrill',
    'paysafecash',
    'paysafecard',
    'instantach'
  ];

  constructor(private configService: ConfigService) {}

  ngOnInit(): void {
    this.isMobileLayout = this.configService.getLayout() === 'mobile';
    if (this.salvageFlowTypes.indexOf(this.salvageFlowType) > -1) {
      this.title = (this.flowTypeMessagesMap as any)[
        this.salvageFlowType
      ].title;
      this.buttonTxt = (this.flowTypeMessagesMap as any)[
        this.salvageFlowType
      ].buttonTxt;
    }
  }

  ignore() {
    this.cancel.emit();
  }

  proceed() {
    this.ok.emit();
  }
}

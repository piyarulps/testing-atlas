import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import {
  AmountFormatter,
  Logger,
  LogMessageEntity,
  LogType
} from '../../../../../../../utils';
import { ConfigService } from '../../../../services/config.service';
import { UtilService } from '../../../../services/util.service';
import { PaymentHandleService } from './../../../../services/payment-handle.service';
import { SetupConfigProvider } from './../../../../services/setup-config.provider';

@Component({
  selector: 'app-amount',
  templateUrl: 'amount.component.html',
  styleUrls: ['amount.component.scss'],
  host: {
    '(document:click)': 'onBodyClick($event)'
  }
})
export class AmountComponent implements OnInit {
  isMobileLayout: boolean;
  editAmount: boolean;
  amount: number;
  amountDecimalPlaces: number;
  showAmountErrorMessage: boolean;
  amountErrorMessage: string = '';

  maxAmount: number;
  displayMaximumAmount: string;
  private PAYMENT_MAXIMUM_AMOUNT = 99999999999;
  private AMOUNT_EXCEEDED_MAXIMUM_LIMIT_MESSAGE = '';
  private INVALID_AMOUNT_MESSAGE = 'Please enter a valid amount';

  displayAmountString: string;

  @ViewChild('amountField')
  amountField: any;

  constructor(
    public setupConfigProvider: SetupConfigProvider,
    private elementRef: ElementRef,
    private configService: ConfigService,
    private paymentHandleService: PaymentHandleService,
    private utilService: UtilService
  ) {}

  ngOnInit() {
    this.isMobileLayout = this.configService.getLayout() === 'mobile';
    this.setupConfigProvider.subscribeForConfigurationReceived(() => {
      this.calculateAmountWithoutDecimals();
    });
    this.calculateAmountWithoutDecimals();
  }

  private calculateAmountWithoutDecimals() {
    this.amountDecimalPlaces = +AmountFormatter.getDecimalPlaces(
      this.setupConfigProvider.currency
    );
    this.maxAmount = this.PAYMENT_MAXIMUM_AMOUNT;
    if (
      this.setupConfigProvider.payout &&
      this.setupConfigProvider.payoutConfig &&
      this.setupConfigProvider.payoutConfig.maximumAmount
    ) {
      this.maxAmount = this.setupConfigProvider.payoutConfig.maximumAmount;
    }
    this.displayMaximumAmount = this.setupConfigProvider.constructDisplayAmount(
      this.maxAmount,
      this.setupConfigProvider.currency
    );
    this.AMOUNT_EXCEEDED_MAXIMUM_LIMIT_MESSAGE = `Please enter an amount not exceeding the maximum amount of
    ${this.displayMaximumAmount}`;
    this.maxAmount = this.maxAmount / Math.pow(10, this.amountDecimalPlaces);
    if (this.setupConfigProvider.amount) {
      this.amount = +this.setupConfigProvider.amount;
      this.amount = this.amount / Math.pow(10, this.amountDecimalPlaces);
      this.editAmount = false;
      this.displayAmountString = this.utilService.addDelimiterToAmount(
        this.amount
      );
    } else {
      this.editAmount = true;
    }
  }

  onKeyDown(event: KeyboardEvent) {
    const keyCode = event.keyCode || event.charCode || event.which;
    const value = (event.target as any).value;
    if (keyCode === 190) {
      if (value.indexOf('.') > -1) {
        event.preventDefault();
      }
      return;
    }
    if (this.utilService.filterOutNonNumbericKeys(event)) {
      return;
    }
    if ([187, 189].indexOf(keyCode) > -1) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  onKeyUp(event: any) {
    const keyCode = event.keyCode || event.charCode || event.which;
    const value = event.target.value;
    this.checkAmountValidity(value);
    if (
      (keyCode === 13 || event.key === 'Enter') &&
      !this.showAmountErrorMessage
    ) {
      this.amountChange(event.target.value);
      this.editAmount = false;
    }
  }

  private checkAmountValidity(amount: string) {
    const amountValue = this.convertStringToAmount(amount);
    if (amountValue > this.maxAmount) {
      this.amountErrorMessage = this.AMOUNT_EXCEEDED_MAXIMUM_LIMIT_MESSAGE;
      this.makeAmountInvalid();
    } else if (amountValue < 1) {
      this.amountErrorMessage = this.INVALID_AMOUNT_MESSAGE;
      this.makeAmountInvalid();
    } else {
      this.makeAmountValid();
    }
  }

  private convertStringToAmount(amount: string) {
    let amountValue = parseFloat(amount);
    amountValue = isNaN(amountValue) ? 0 : amountValue;
    amountValue = Math.abs(
      parseFloat(amountValue.toFixed(this.amountDecimalPlaces))
    );
    return amountValue;
  }

  amountChange(amount: string) {
    this.checkAmountValidity(amount);
    if (!this.paymentHandleService.isValidAmount) {
      return;
    }
    let amountValue = this.convertStringToAmount(amount);
    this.setupConfigProvider.amount = parseFloat(
      (Math.pow(10, this.amountDecimalPlaces) * amountValue).toFixed(
        this.amountDecimalPlaces
      )
    );
    this.setupConfigProvider.displayAmount =
      this.setupConfigProvider.constructDisplayAmount(
        this.setupConfigProvider.amount,
        this.setupConfigProvider.currency
      );
    this.setupConfigProvider.displayButtonAmount =
      this.utilService.addDelimiterToButtonText(
        this.setupConfigProvider.displayAmount
      );
    Logger.log(
      new LogMessageEntity(LogType.CONVERSION, 'amount edited in checkout', {
        newAmount: amountValue,
        oldAmount: this.amount
      }),
      this.configService.constructLogDetails()
    );
    this.amount = amountValue;
    this.displayAmountString = this.utilService.addDelimiterToAmount(
      this.amount
    );
    this.setupConfigProvider.amountUpdatedSubject.next();
  }

  private makeAmountInvalid() {
    this.showAmountErrorMessage = true;
    this.paymentHandleService.isValidAmount = false;
  }

  private makeAmountValid() {
    this.showAmountErrorMessage = false;
    this.paymentHandleService.isValidAmount = true;
  }

  onBodyClick(event: MouseEvent) {
    if (
      !this.elementRef.nativeElement.contains(event.target) &&
      this.amount &&
      !this.showAmountErrorMessage
    ) {
      this.editAmount = false;
    }
  }

  confirmAmountChanges() {
    if (this.paymentHandleService.isValidAmount) {
      this.editAmount = false;
    }
  }

  onEditClick() {
    this.editAmount = true;
    this.bringFocusToTheEnd(this.amountField.nativeElement);
    Logger.log(
      new LogMessageEntity(LogType.CONVERSION, 'edit amount clicked', {}),
      this.configService.constructLogDetails()
    );
  }

  private bringFocusToTheEnd(element: HTMLInputElement) {
    setTimeout(() => {
      element.focus();
      const value = element.value;
      element.value = '';
      setTimeout(() => {
        element.value = value;
      });
    });
  }
}

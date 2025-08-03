import {
  Component,
  EventEmitter,
  OnDestroy,
  OnInit,
  Output
} from '@angular/core';
import { IntervalService } from '../../../../services/interval.service';
import { UtilService } from '../../../../services/util.service';

const RESET_COUNTER_FUNCTION = 'resetCounter()';

@Component({
  selector: 'app-window-idle-checker',
  templateUrl: 'window-idle-checker.component.html',
  styleUrls: ['window-idle-checker.component.scss'],
  host: {
    '(document:click)': RESET_COUNTER_FUNCTION,
    '(document:mousemove)': RESET_COUNTER_FUNCTION,
    '(document:keypress)': RESET_COUNTER_FUNCTION
  },
  providers: [IntervalService]
})
export class WindowIdleCheckerComponent implements OnInit, OnDestroy {
  TIMEOUT_IN_SECONDS = 900;
  INTERMEDIATE_EXPIRY_IN_SECONDS = 600;
  idleCounterInSeconds = 0;
  @Output() windowIdleTimeExpired = new EventEmitter<boolean>();
  showExpiryWarningPopup: boolean = false;
  countDownText: string = '';

  constructor(
    private intervalService: IntervalService,
    private utilService: UtilService
  ) {}

  ngOnInit() {
    this.initializeTimer();
  }

  private initializeTimer() {
    this.idleCounterInSeconds = 0;
    this.intervalService.setInterval(() => {
      this.checkIdleTime();
    }, 1000);
  }

  private disableComponent() {
    this.intervalService.clearInterval();
  }

  private checkIdleTime() {
    this.idleCounterInSeconds++;
    if (this.idleCounterInSeconds === this.INTERMEDIATE_EXPIRY_IN_SECONDS) {
      this.showExpiryWarningPopup = true;
    }
    if (this.showExpiryWarningPopup) {
      this.countDownText = this.utilService.convertSecondsToMinutes(
        this.TIMEOUT_IN_SECONDS - this.idleCounterInSeconds
      );
    }
    if (this.idleCounterInSeconds > this.TIMEOUT_IN_SECONDS) {
      this.showExpiryWarningPopup = false;
      this.disableComponent();
      this.windowIdleTimeExpired.emit(true);
    }
  }

  private resetCounter() {
    if (this.showExpiryWarningPopup) {
      return;
    }
    this.idleCounterInSeconds = 0;
  }

  closeWarningPopup() {
    this.showExpiryWarningPopup = false;
    this.resetCounter();
  }

  ngOnDestroy() {
    this.disableComponent();
  }
}

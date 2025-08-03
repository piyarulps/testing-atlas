import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output
} from '@angular/core';
import { IntervalService } from '../../../../services/interval.service';
import { UtilService } from './../../../../services/util.service';

@Component({
  selector: 'app-timer-component',
  templateUrl: './timer.component.html',
  styleUrls: ['./timer.component.scss'],
  providers: [IntervalService]
})
export class TimerComponent implements OnInit, OnDestroy {
  @Input() count: number;
  @Input() visibilityThreshold: number;
  @Output() countdownExpired = new EventEmitter<boolean>();
  @Output() thresholdReached = new EventEmitter();
  timeText = '';
  timerEnabled = true;

  constructor(
    private intervalService: IntervalService,
    private utilService: UtilService
  ) {}

  ngOnInit() {
    this.enableTimer();
  }

  disableTimer() {
    this.timerEnabled = false;
    this.intervalService.clearInterval();
  }

  enableTimer() {
    this.timerEnabled = true;
    this.startTimer();
  }

  private startTimer() {
    this.intervalService.setInterval(() => {
      this.changeTimeMessage();
    }, 1000);
  }

  private changeTimeMessage() {
    this.count--;
    this.timeText = this.utilService.convertSecondsToMinutes(this.count);
    if (this.count === this.visibilityThreshold) {
      this.thresholdReached.emit();
    }
    if (this.count === -1) {
      this.countdownExpired.emit(true);
      this.disableTimer();
    }
  }

  ngOnDestroy() {
    this.disableTimer();
  }
}

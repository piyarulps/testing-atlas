import {
  Component,
  EventEmitter,
  OnDestroy,
  OnInit,
  Output
} from '@angular/core';
import { Subscription } from 'rxjs';
import { IntervalService } from '../../../../services/interval.service';
import { NetworkCheckerService } from '../../../../services/network-checker.service';

@Component({
  selector: 'app-network-checker',
  template: '',
  providers: [IntervalService]
})
export class NetworkCheckerComponent implements OnInit, OnDestroy {
  @Output() isOffline = new EventEmitter<boolean>();
  private readonly CHECK_INTERVAL_IN_MILLISECONDS: number = 10000;
  private networkConnectionSubscription: Subscription;

  constructor(
    private intervalService: IntervalService,
    private networkCheckerService: NetworkCheckerService
  ) {}

  ngOnInit() {
    this.enableNetworkCheck();
    this.listenForNetworkConnectionLoss();
  }

  private listenForNetworkConnectionLoss() {
    this.networkConnectionSubscription =
      this.networkCheckerService.networkConnectionLost$.subscribe(
        (data: boolean) => {
          if (data) {
            this.isOffline.emit(true);
          } else {
            this.isOffline.emit(false);
          }
        }
      );
  }

  private enableNetworkCheck() {
    this.intervalService.setInterval(() => {
      this.checkNetworkConnectivity();
    }, this.CHECK_INTERVAL_IN_MILLISECONDS);
  }

  private checkNetworkConnectivity() {
    this.networkCheckerService.getTestResource().subscribe(
      () => {},
      () => {
        this.isOffline.emit(true);
      },
      () => {
        this.isOffline.emit(false);
      }
    );
  }

  disableNetworkCheck() {
    this.intervalService.clearInterval();
  }

  ngOnDestroy() {
    this.disableNetworkCheck();
    if (this.networkConnectionSubscription) {
      this.networkConnectionSubscription.unsubscribe();
    }
  }
}

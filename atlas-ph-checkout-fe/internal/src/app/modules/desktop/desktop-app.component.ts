import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { Router } from '@angular/router';
import { CommunicationProvider } from './../../services/communication.provider';

@Component({
  templateUrl: './desktop-app.component.html',
  styleUrls: ['./desktop-app.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class DesktopAppComponent implements OnInit {
  constructor(
    private communication: CommunicationProvider,
    private router: Router
  ) {}

  ngOnInit() {
    this.communication.subscribeFlowControlSuccess((details: string) => {
      this.router.navigate(['/desktop/success'], {
        queryParams: { customMessage: details }
      });
    });
    this.communication.subscribeFlowControlFailure((details: string) => {
      this.router.navigate(['/desktop/failure'], {
        queryParams: { customMessage: details }
      });
    });
  }
}

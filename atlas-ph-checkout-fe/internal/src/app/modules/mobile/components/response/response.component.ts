import { Component } from '@angular/core';

import { SetupConfigProvider } from '../../../../services/setup-config.provider';

@Component({
  selector: 'app-response',
  templateUrl: './response.component.html',
  styleUrls: ['./response.component.scss']
})
export class ResponseComponent {
  constructor(public setupConfigProvider: SetupConfigProvider) {}
}

import { Component, EventEmitter, Output } from '@angular/core';

import { SetupConfigProvider } from './../../../../services/setup-config.provider';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent {
  @Output()
  close: EventEmitter<any> = new EventEmitter();

  constructor(public setupConfigProvider: SetupConfigProvider) {}
}

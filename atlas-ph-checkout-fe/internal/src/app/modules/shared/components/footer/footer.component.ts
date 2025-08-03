import { Component, OnInit } from '@angular/core';

import { ConfigService } from './../../../../services/config.service';
import { SetupConfigProvider } from './../../../../services/setup-config.provider';

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.scss']
})
export class FooterComponent implements OnInit {
  isMobileLayout: boolean;

  constructor(
    public setupConfigProvider: SetupConfigProvider,
    private configService: ConfigService
  ) {}

  ngOnInit(): void {
    this.isMobileLayout = this.configService.getLayout() === 'mobile';
  }
}

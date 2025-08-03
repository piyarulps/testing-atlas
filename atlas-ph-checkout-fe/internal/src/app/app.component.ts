import { Component, NgZone, OnInit, ViewEncapsulation } from '@angular/core';
import { Router } from '@angular/router';
import { ConfigService } from './services/config.service';
import { SetupConfigProvider } from './services/setup-config.provider';
import { UtilService } from './services/util.service';
@Component({
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class AppComponent implements OnInit {
  private readonly mobileMaxWidth = 480;
  private isMobileLayout: boolean;

  constructor(
    private router: Router,
    private ngZone: NgZone,
    private configService: ConfigService,
    public setupConfigProvider: SetupConfigProvider,
    public utilService: UtilService
  ) {}

  ngOnInit() {
    this.loadGoogleAnalytics();
    this.switchLayout(screen.width <= this.mobileMaxWidth);
    this.registerConfigurationListener();
  }

  private loadGoogleAnalytics() {
    ((w: any, d, s, l, i) => {
      w[l] = w[l] || [];
      w[l].push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
      let f = d.getElementsByTagName(s)[0],
        j: any = d.createElement(s),
        dl = l !== 'dataLayer' ? '&l=' + l : '';
      j['async'] = true;
      j['src'] = 'https://www.googletagmanager.com/gtm.js?id=' + i + dl;
      f.parentNode.insertBefore(j, f);
    })(
      window,
      document,
      'script',
      'dataLayer',
      this.utilService.getAnalyticsAccountId()
    );
  }

  private registerConfigurationListener() {
    this.setupConfigProvider.configurationReceived$.subscribe(() => {
      this.switchLayout(screen.width <= this.mobileMaxWidth);
    });
  }

  private switchLayout(isMobileLayout: boolean) {
    // There is a bug in 4.x version angular where nested routes change detection won't work properly
    // That is why we are using below hack.
    this.ngZone.run(() => {
      const landscapeQuery: MediaQueryList = window.matchMedia(
        'screen and (min-device-width : 481px) and (max-device-width : 850px) and (orientation: landscape)'
      );
      if (landscapeQuery.matches && this.isMobileLayout) {
        return;
      }
      isMobileLayout = isMobileLayout || landscapeQuery.matches;
      if (isMobileLayout) {
        this.router.navigateByUrl('/mobile');
        this.configService.setLayout('mobile');
      } else {
        this.router.navigateByUrl('/desktop');
        this.configService.setLayout('desktop');
      }
      this.isMobileLayout = isMobileLayout;
    });
  }
}

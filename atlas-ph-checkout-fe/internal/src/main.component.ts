import { Component } from '@angular/core';
import { Route, Router } from '@angular/router';
import { SKINS } from './main-routes';
import { WindowService } from './services/window.service';

@Component({
  selector: 'app-main',
  template: '<router-outlet></router-outlet>'
})
export class MainComponent {
  constructor(
    private router: Router,
    private windowService: WindowService
  ) {
    this.configureSkinRoutes();
  }

  private configureSkinRoutes() {
    let SKIN_KEY = 'skin';

    let routes = this.router.config;

    let queryParams = this.queryParamParser(
      this.windowService.location.search.slice(1)
    );

    let skinToBeLoaded =
      (queryParams.get(SKIN_KEY) && queryParams.get(SKIN_KEY)[0]) ||
      SKINS.DEFAULT;

    let knownSkin = false;

    Object.keys(SKINS).forEach((skin: string) => {
      if (skinToBeLoaded === SKINS[skin]) {
        knownSkin = true;
      }
    });

    skinToBeLoaded = knownSkin ? skinToBeLoaded : SKINS.DEFAULT;

    routes = routes.filter((v: Route) => {
      return v.data.skin === skinToBeLoaded;
    });

    this.router.resetConfig(routes);
  }

  private queryParamParser(rawParams: string = ''): Map<string, string[]> {
    const map = new Map<string, string[]>();
    if (rawParams.length > 0) {
      const params: string[] = rawParams.split('&');
      params.forEach((param: string) => {
        const equalIndex = param.indexOf('=');
        const [key, val]: string[] =
          equalIndex === -1
            ? [param, '']
            : [param.slice(0, equalIndex), param.slice(equalIndex + 1)];
        const list = map.get(key) || [];
        list.push(val);
        map.set(key, list);
      });
    }
    return map;
  }
}

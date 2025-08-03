import { AppModule } from 'internal/src/app/app.module';
import { enableProdMode } from '@angular/core';
import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';

enableProdMode();

platformBrowserDynamic().bootstrapModule(AppModule);

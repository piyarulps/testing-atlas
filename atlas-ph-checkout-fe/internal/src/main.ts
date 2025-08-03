import '@angular/compiler';
import { enableProdMode } from '@angular/core';
import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';
import { MainModule } from './main.module';
import { platformBrowser } from '@angular/platform-browser';

enableProdMode();

platformBrowser()
  .bootstrapModule(MainModule)
  .catch((err) => console.error(err));

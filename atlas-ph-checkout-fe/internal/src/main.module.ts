import { HashLocationStrategy, LocationStrategy } from '@angular/common';
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

import { MainRoutingModule } from './main-routing.module';

import { MainComponent } from './main.component';

import { GlobalStateService } from './services/global-state.service';
import { WindowService } from './services/window.service';

@NgModule({
  imports: [BrowserModule, BrowserAnimationsModule, MainRoutingModule],
  declarations: [MainComponent],
  bootstrap: [MainComponent],
  providers: [
    WindowService,
    GlobalStateService,
    { provide: LocationStrategy, useClass: HashLocationStrategy }
  ]
})
export class MainModule {}

import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {

  // Purpose of the following code is only for an example!

  title = 'angular';
  init = false;

  switchInit(): void {
    this.init = !this.init;
  }

  showMessage(): boolean {
    return this.init;
  }
}

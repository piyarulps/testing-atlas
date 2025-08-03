import { Component } from '@angular/core';
import { WhitelabellingService } from './../../../../services/whitelabelling.service';

@Component({
  selector: 'app-loader',
  templateUrl: './loader.component.html',
  styleUrls: ['./loader.component.scss']
})
export class LoaderComponent {
  loaderValue = 'paysafe';
  constructor(protected whitelabellingService: WhitelabellingService) {}

  ngOnInit() {
    this.whitelabellingService.currentLoader.subscribe(
      (loader) => (this.loaderValue = loader || this.loaderValue)
    );
  }
}

import { AfterViewInit, Component, ElementRef, Input } from '@angular/core';

@Component({
  selector: 'app-section-loader',
  templateUrl: 'section-loader.component.html',
  styleUrls: ['section-loader.component.scss']
})
export class SectionLoaderComponent implements AfterViewInit {
  @Input()
  asyncLoader = true;

  @Input()
  className = '';

  constructor(private elementRef: ElementRef) {}

  ngAfterViewInit() {
    if (this.className) {
      this.elementRef.nativeElement
        .getElementsByTagName('div')[0]
        .classList.add(this.className);
    }
  }
}

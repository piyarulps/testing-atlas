import { Directive, Input, HostListener, ElementRef } from '@angular/core';

@Directive({
    selector: '[appCustomPipe]'
})
export class CustomPipeDirective {
    @Input() appCustomPipe: any; // Define the input property for the pipe

    constructor(private el: ElementRef) { }

    @HostListener('input') onInput() {
        const transformedValue = this.appCustomPipe.transform(this.el.nativeElement.value);
        this.el.nativeElement.value = transformedValue;
    }
}
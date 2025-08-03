import { Router } from '@angular/router';

import {
  ComponentFactoryResolver,
  ComponentRef,
  Directive,
  HostListener,
  Input,
  ViewContainerRef
} from '@angular/core';

import { TooltipComponent } from './tooltip.component';

@Directive({
  selector: '[tooltip]'
})
export class TooltipDirective {
  @Input('tooltip')
  tooltip: string | TooltipComponent;

  @Input()
  tooltipPlacement: 'top' | 'bottom' | 'left' | 'right' = 'top';

  private tooltipComp: ComponentRef<TooltipComponent>;
  private visible: boolean;
  private router: Router;

  constructor(
    private viewContainerRef: ViewContainerRef,
    private route: Router,
    private resolver: ComponentFactoryResolver
  ) {
    this.router = this.route;
    this.router.events.subscribe((event) => {
      this.hideAll();
    });
  }

  @HostListener('focusin')
  @HostListener('mouseenter')
  show(): void {
    this.hideAll();
    this.visible = true;
    if (typeof this.tooltip === 'string') {
      let factory;
      try {
        factory = this.resolver.resolveComponentFactory(TooltipComponent);
      } catch (ex) {
        console.log(ex);
      }
      if (!this.visible) {
        return;
      }
      this.tooltipComp = this.viewContainerRef.createComponent(
        factory
      ) as ComponentRef<TooltipComponent>;
      this.tooltipComp.instance.hostElement =
        this.viewContainerRef.element.nativeElement;
      this.tooltipComp.instance.content = this.tooltip as string;
      this.tooltipComp.instance.placement = this.tooltipPlacement;
    } else {
      const tooltip = this.tooltip as TooltipComponent;
      tooltip.hostElement = this.viewContainerRef.element.nativeElement;
      tooltip.placement = this.tooltipPlacement;
      tooltip.show();
    }
  }

  @HostListener('focusout')
  @HostListener('mouseleave')
  @HostListener('DOMNodeRemovedFromDocument')
  hide(): void {
    if (!this.visible) {
      return;
    }

    this.visible = false;
    if (this.tooltipComp) {
      this.tooltipComp.destroy();
    }

    this.hideAll();

    if (this.tooltip instanceof TooltipComponent) {
      (this.tooltip as TooltipComponent).hide();
    }
  }

  hideAll() {
    if (document.querySelector('tooltip-content')) {
      document
        .querySelector('body')
        .removeChild(document.querySelector('tooltip-content'));
    }
  }
}

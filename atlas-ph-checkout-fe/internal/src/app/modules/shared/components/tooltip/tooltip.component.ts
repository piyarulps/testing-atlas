import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  Input
} from '@angular/core';

let TOOLTIP = 'tooltip-content';

@Component({
  selector: TOOLTIP,
  templateUrl: './tooltip.component.html',
  styleUrls: ['./tooltip.component.scss']
})
export class TooltipComponent implements AfterViewInit {
  @Input()
  hostElement: HTMLElement;

  @Input()
  content: string;

  @Input()
  placement: 'top' | 'bottom' | 'left' | 'right' = 'top';

  top: number = -100000;
  left: number = -100000;
  isIn: boolean = false;
  isFade: boolean = false;

  constructor(
    private element: ElementRef,
    private cdr: ChangeDetectorRef
  ) {}

  ngAfterViewInit(): void {
    this.show();
    this.cdr.detectChanges();
  }

  show(): void {
    if (!this.hostElement) {
      return;
    }
    const p = this.positionElements(
      this.hostElement,
      this.element.nativeElement.children[0],
      this.placement
    );
    this.top = p.top;
    this.left = p.left;
    this.isIn = true;
    if (document.querySelector(TOOLTIP)) {
      document
        .querySelector('body')
        .appendChild(document.querySelector(TOOLTIP));
    }
  }

  hide(): void {
    this.top = -100000;
    this.left = -100000;
    this.isIn = false;
  }
  /**
   *
   *
   * @private
   * @param {HTMLElement} hostEl
   * @param {HTMLElement} targetEl
   * @param {string} positionStr
   * @returns {{ top: number, left: number }}
   *
   * @memberOf TooltipComponent
   */
  positionElements(
    hostEl: HTMLElement,
    targetEl: HTMLElement,
    positionStr: string
  ): { top: number; left: number } {
    let positionStrParts = positionStr.split('-');
    let pos0 = positionStrParts[0];
    let pos1 = positionStrParts[1] || 'center';
    let hostElPos = this.offset(hostEl);
    let targetElWidth = targetEl.offsetWidth;
    let targetElHeight = targetEl.offsetHeight;
    let shiftWidth: any = {
      center: function (): number {
        return hostElPos.left + hostElPos.width / 2 - targetElWidth / 2;
      },
      left: function (): number {
        return hostElPos.left;
      },
      right: function (): number {
        return hostElPos.left + hostElPos.width;
      }
    };

    let shiftHeight: any = {
      center: function (): number {
        return hostElPos.top + hostElPos.height / 2 - targetElHeight / 2;
      },
      top: function (): number {
        return hostElPos.top;
      },
      bottom: function (): number {
        return hostElPos.top + hostElPos.height;
      }
    };

    let targetElPos: { top: number; left: number };
    switch (pos0) {
      case 'right':
        targetElPos = {
          top: shiftHeight[pos1](),
          left: shiftWidth[pos0]()
        };
        break;

      case 'left':
        targetElPos = {
          top: shiftHeight[pos1](),
          left: hostElPos.left - targetElWidth
        };
        break;

      case 'bottom':
        targetElPos = {
          top: shiftHeight[pos0](),
          left: shiftWidth[pos1]()
        };
        break;

      default:
        targetElPos = {
          top: hostElPos.top - targetElHeight,
          left: shiftWidth[pos1]()
        };
        break;
    }

    return targetElPos;
  }

  /**
   *
   *
   * @private
   * @param {*} nativeEl
   * @returns {{ width: number, height: number, top: number, left: number }}
   *
   * @memberOf TooltipComponent
   */
  private offset(nativeEl: any): {
    width: number;
    height: number;
    top: number;
    left: number;
  } {
    const boundingClientRect = nativeEl.getBoundingClientRect();

    return {
      width: boundingClientRect.width || nativeEl.offsetWidth,
      height: boundingClientRect.height || nativeEl.offsetHeight,
      top:
        boundingClientRect.top +
        (window.pageYOffset || window.document.documentElement.scrollTop),
      left:
        boundingClientRect.left +
        (window.pageXOffset || window.document.documentElement.scrollLeft)
    };
  }
}

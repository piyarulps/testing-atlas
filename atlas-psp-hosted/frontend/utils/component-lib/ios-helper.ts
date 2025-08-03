import { StyleHelper } from './style-helper';

class IosHelper {
  private leftPosition: number;

  private topPosition: number;

  private bodyStyle: Node;

  isDeviceIos(): boolean {
    return /iPad|iPhone|iPod/.test(navigator.userAgent);
  }

  appendElement(element: HTMLElement): void {
    const html = document.getElementsByTagName('html')[0];
    html.insertBefore(element, html.firstChild);
  }

  resolveIosStyles(): void {
    this.savePosition();
    this.bodyStyle = StyleHelper.applyStyle({
      'html body': {
        position: 'fixed !important',
        transform: `translate3d(-${this.leftPosition}px,-${this.topPosition}px,0px) !important`,
        right: '0 !important',
        left: '0 !important',
      },
    }).ownerNode;
  }

  removeBodyStyles(): void {
    this.bodyStyle.parentNode.removeChild(this.bodyStyle);
  }

  scrollToDefaultPosition(): void {
    window.scrollTo(this.leftPosition, this.topPosition);
  }

  registerForTouchStartEvent(): void {
    document.addEventListener('touchstart', {} as EventListenerObject);
  }

  private savePosition(): void {
    this.leftPosition = document.body.scrollLeft;
    this.topPosition = document.body.scrollTop;
  }
}

const iosHelper = new IosHelper();

export { iosHelper };

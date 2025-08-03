import { iosHelper } from 'component-lib/ios-helper';
import { Style, StyleHelper } from 'component-lib/style-helper';

describe('Ios helper', () => {
  const IOS_STYLES: Style = {
    'html body': {
      position: 'fixed !important',
      transform: 'translate3d(-0px,-0px,0px) !important',
      right: '0 !important',
      left: '0 !important',
    },
  };
  const IFRAME = document.createElement('iframe');

  let styleHelperApplyStyleSpy: jasmine.Spy;
  let windowScrollToSpy: jasmine.Spy;

  beforeEach(() => {
    styleHelperApplyStyleSpy = spyOn(StyleHelper, 'applyStyle').and.stub();
    windowScrollToSpy = spyOn(window, 'scrollTo').and.stub();
  });

  afterEach(() => {
    clearHtml();
  });

  it('should set correct styles on body', (done: DoneFn) => {
    styleHelperApplyStyleSpy.and.callFake((styles: Style) => {
      expect(IOS_STYLES).toEqual(styles);
      done();
      return {};
    });
    iosHelper.resolveIosStyles();
  });

  it('should scroll to default position', () => {
    iosHelper.scrollToDefaultPosition();
    expect(windowScrollToSpy).toHaveBeenCalled();
  });

  it('should remove styles from body', () => {
    const STYLE = {
      ownerNode: {
        parentNode: {
          removeChild(): void {
            /* do nothing */
          },
        },
      },
    };
    const removeChildSpy = spyOn(STYLE.ownerNode.parentNode, 'removeChild');
    styleHelperApplyStyleSpy.and.returnValue(STYLE);

    iosHelper.resolveIosStyles();
    iosHelper.removeBodyStyles();

    expect(removeChildSpy).toHaveBeenCalledWith(STYLE.ownerNode);
  });

  it('should append iframe in html', () => {
    const styleSheet = applyStyle();
    styleHelperApplyStyleSpy.and.returnValue(styleSheet);

    expect(getElement('iframe')).toBeUndefined();
    iosHelper.appendElement(IFRAME);
    expect(getElement('iframe')).toBeDefined('Iframe is not present');
  });

  it('should register for touchstart event', () => {
    const addEventListenerSpy = spyOn(document, 'addEventListener');

    iosHelper.registerForTouchStartEvent();

    expect(addEventListenerSpy).toHaveBeenCalledWith('touchstart', {});
  });

  function applyStyle(): StyleSheet {
    const styleElement = document.createElement('style');
    const headElement = document.getElementsByTagName('head')[0];
    headElement.appendChild(styleElement);
    return styleElement.sheet;
  }

  function getElement(element: string): Element {
    return document.getElementsByTagName(element)[0];
  }

  function clearHtml(): void {
    for (const elementName of ['iframe', 'style']) {
      const element = getElement(elementName);
      if (element) {
        element.parentElement.removeChild(element);
      }
    }
  }
});

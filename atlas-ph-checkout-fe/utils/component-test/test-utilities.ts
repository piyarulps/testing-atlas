export function getElementStyle(el: HTMLElement): CSSStyleDeclaration {
  if (window.getComputedStyle) {
    return window.getComputedStyle(el);
  } else if ((el as any).currentStyle) {
    return (el as any).currentStyle;
  }
  fail("Can't obtain element styles");
  return null as CSSStyleDeclaration;
}

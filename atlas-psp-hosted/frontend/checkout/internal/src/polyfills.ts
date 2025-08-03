/** IE10 and IE11 requires the following for NgClass support on SVG elements */
import 'classlist.js'; // Run `npm install --save classlist.js`.
import 'core-js/es/array';
import 'core-js/es/map';
// Import "core-js/es/date";
// Import "core-js/es/function";
// Import "core-js/es/map";
// Import "core-js/es/math";
// Import "core-js/es/number";
import 'core-js/es/object';
// Import "core-js/es/parse-float";
// Import "core-js/es/parse-int";
// Import "core-js/es/regexp";
import 'core-js/es/set';
import 'core-js/es/string';
import 'core-js/es/symbol';
import 'core-js/proposals/reflect-metadata';

/**
 * This file includes polyfills needed by Angular and is loaded before the app.
 * You can add your own extra polyfills to this file.
 *
 * This file is divided into 2 sections:
 *   1. Browser polyfills. These are applied before loading ZoneJS and are sorted by browsers.
 *   2. Application imports. Files imported after ZoneJS that should be loaded before your main
 *      file.
 *
 * The current setup is for so-called "evergreen" browsers; the last versions of browsers that
 * automatically update themselves. This includes Safari >= 10, Chrome >= 55 (including Opera),
 * Edge >= 13 on the desktop, and iOS 10 and Chrome on mobile.
 *
 * Learn more in https://angular.io/docs/ts/latest/guide/browser-support.html
 */
/** ************************************************************************************************
 * BROWSER POLYFILLS
 */
/** IE9, IE10 and IE11 requires all of the following polyfills. * */
/** ************************************************************************************************
 * APPLICATION IMPORTS
 */
/**
 * Date, currency, decimal and percent pipes.
 * Needed for: All but Chrome, Firefox, Edge, IE11 and Safari 10
 */
import 'intl'; // Run `npm install --save intl`.
/** IE10 and IE11 requires the following to support `@angular/animation`. */
// Import "web-animations-js"; // Run `npm install --save web-animations-js`.
/** ALL Firefox browsers require the following to support `@angular/animation`. * */
import 'web-animations-js'; // Run `npm install --save web-animations-js`.
/** ************************************************************************************************
 * Zone JS is required by Angular itself.
 */
import 'zone.js/dist/zone'; // Included with Angular CLI.

/**
 * Protect window.console method calls, e.g. console is not defined on IE
 * unless dev tools are open, and IE doesn't define console.debug
 *
 * Chrome 41.0.2272.118: debug,error,info,log,warn,dir,dirxml,table,trace,assert,count,markTimeline,
 * profile,profileEnd, time,timeEnd,timeStamp,timeline,timelineEnd,group,groupCollapsed,groupEnd,
 * clear
 * Firefox 37.0.1: log,info,warn,error,exception,debug,table,trace,dir,group,groupCollapsed,
 * groupEnd,time,timeEnd,profile,profileEnd,assert,count
 * Internet Explorer 11: select,log,info,warn,error,debug,assert,time,timeEnd,timeStamp,group,
 * groupCollapsed,groupEnd,trace,clear,dir,dirxml,count,countReset,cd
 * Safari 6.2.4: debug,error,log,info,warn,clear,dir,dirxml,table,trace,assert,count,profile,
 * profileEnd,time,timeEnd,timeStamp,group,groupCollapsed,groupEnd
 * Opera 28.0.1750.48: debug,error,info,log,warn,dir,dirxml,table,trace,assert,count,markTimeline,
 * profile,profileEnd,time,timeEnd,timeStamp,timeline,timelineEnd,group,groupCollapsed,groupEnd,
 * clear
 */
// eslint-disable-next-line
(function(): void {
  // Union of Chrome, Firefox, IE, Opera, and Safari console methods
  const methods: string[] = [
    'assert',
    'cd',
    'clear',
    'count',
    'countReset',
    'debug',
    'dir',
    'dirxml',
    'error',
    'exception',
    'group',
    'groupCollapsed',
    'groupEnd',
    'info',
    'log',
    'markTimeline',
    'profile',
    'profileEnd',
    'select',
    'table',
    'time',
    'timeEnd',
    'timeStamp',
    'timeline',
    'timelineEnd',
    'trace',
    'warn',
  ];
  let { length } = methods;
  const console: any = (window as any).console || {};
  let method: string;
  const noop: Function = (): void => {
    /* Empty Function */
  };
  while (length--) {
    method = methods[length];
    // Define undefined methods as noops to prevent errors
    if (!(console as any)[method]) (console as any)[method] = noop;
  }

  if (!Element.prototype.matches) {
    Element.prototype.matches = (Element.prototype as any).msMatchesSelector || Element.prototype.webkitMatchesSelector;
  }
})();

// eslint-disable-next-line
(function(d: Document): void {
  if (navigator.userAgent.indexOf('MSIE 9') === -1) return;
  d.addEventListener('selectionchange', (): void => {
    const el: Element = d.activeElement;
    if (el.tagName === 'INPUT') {
      const ev: CustomEvent = d.createEvent('CustomEvent');
      setTimeout(() => {
        ev.initCustomEvent('input', true, true, {});
        el.dispatchEvent(ev);
      });
    }
  });
})(document);

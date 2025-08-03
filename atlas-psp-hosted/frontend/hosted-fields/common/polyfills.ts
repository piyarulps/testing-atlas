// import "core-js/es/date";
import 'core-js/es6/array';
import 'core-js/es6/map';
// import "core-js/es/object";
import 'core-js/es6/promise';
/** Evergreen browsers require these. * */
// import "core-js/es/reflect";
// import "core-js/es/function";
// import "core-js/es/parse-int";
// import "core-js/es/parse-float";
// import "core-js/es/number";
// import "core-js/es/math";
import 'core-js/es6/string';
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
/** *************************************************************************************************
 * BROWSER POLYFILLS
 */
/** IE9, IE10 and IE11 requires all of the following polyfills. * */
// import "core-js/es/symbol";
// import "core-js/es/reflect";
/** *************************************************************************************************
 * APPLICATION IMPORTS
 */
// import "core-js/es/regexp";
// import "core-js/es/map";
// import "core-js/es/set";
/** IE10 and IE11 requires the following to support `@angular/animation`. */
// import "web-animations-js"; // Run `npm install --save web-animations-js`.
/** ALL Firefox browsers require the following to support `@angular/animation`. * */
// import 'web-animations-js';  // Run `npm install --save web-animations-js`.

/**
 * Protect window.console method calls, e.g. console is not defined on IE
 * unless dev tools are open, and IE doesn't define console.debug
 *
 * Chrome 41.0.2272.118: debug,error,info,log,warn,dir,dirxml,table,trace,assert,count,markTimeline,profile,profileEnd,
 *  time,timeEnd,timeStamp,timeline,timelineEnd,group,groupCollapsed,groupEnd,clear
 * Firefox 37.0.1: log,info,warn,error,exception,debug,table,trace,dir,group,groupCollapsed,groupEnd,time,timeEnd,
 *  profile,profileEnd,assert,count
 * Internet Explorer 11: select,log,info,warn,error,debug,assert,time,timeEnd,timeStamp,group,groupCollapsed,groupEnd,
 *  trace,clear,dir,dirxml,count,countReset,cd
 * Safari 6.2.4: debug,error,log,info,warn,clear,dir,dirxml,table,trace,assert,count,profile,profileEnd,time,timeEnd,
 *  timeStamp,group,groupCollapsed,groupEnd
 * Opera 28.0.1750.48: debug,error,info,log,warn,dir,dirxml,table,trace,assert,count,markTimeline,profile,profileEnd,
 *  time,timeEnd,timeStamp,timeline,timelineEnd,group,groupCollapsed,groupEnd,clear
 */
// eslint-disable-next-line
(function(): void {
  // Union of Chrome, Firefox, IE, Opera, and Safari console methods
  const methods: Array<string> = [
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
  // eslint-disable-next-line
  const console = ((window as any).console = window.console || {});
  let method: string;
  // eslint-disable-next-line
  const noop = function() {};
  while (length--) {
    method = methods[length];
    // define undefined methods as noops to prevent errors
    if (!(console as any)[method]) (console as any)[method] = noop;
  }
})();

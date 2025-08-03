// Run `npm install --save classlist.js`.
import 'core-js/es/array';
import 'core-js/es/date';
import 'core-js/es/function';
import 'core-js/es/map';
import 'core-js/es/math';
import 'core-js/es/number';
import 'core-js/es/object';
import 'core-js/es/parse-float';
import 'core-js/es/parse-int';
import 'core-js/es/reflect';
import 'core-js/es/regexp';
import 'core-js/es/set';
import 'core-js/es/string';
import 'core-js/es/symbol';
import 'core-js/proposals/reflect-metadata';
import 'intl'; // Run `npm install --save intl`.
// Run `npm install --save web-animations-js`.
import 'zone.js'; // Included with Angular CLI.

(function () {
  // Union of Chrome, Firefox, IE, Opera, and Safari console methods
  let methods = [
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
    'warn'
  ];
  let length = methods.length;
  let console = ((window as any).console = window.console || {});
  let method;
  let noop = function () {};
  while (length) {
    --length;
    method = methods[length];
    // define undefined methods as noops to prevent errors
    if (!(console as any)[method]) {
      (console as any)[method] = noop;
    }
  }
})();

(function (d) {
  if (navigator.userAgent.indexOf('MSIE 9') === -1) return;
  d.addEventListener('selectionchange', function () {
    let el = d.activeElement;
    if (el.tagName === 'INPUT') {
      let ev = d.createEvent('CustomEvent');
      setTimeout(() => {
        ev.initCustomEvent('input', true, true, {});
        el.dispatchEvent(ev);
      });
    }
  });
})(document);

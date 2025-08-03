var browser_stack_configurations = require("../browserstack-browser-configurations.json");

module.exports = function (config) {
  var browsers = config.bamboo ? browser_stack_configurations.CheckoutBambooBrowsersArray : ["ChromeHeadless"];

  config.set({
    browserStack: {
      name: "atlas Checkout SDK: " + new Date().toUTCString(),
      ... browser_stack_configurations.browserStackCredentials,
    },

    customLaunchers: browser_stack_configurations.customLaunchers,

    // base path that will be used to resolve all patterns (eg. files, exclude)
    basePath: "",

    // frameworks to use
    // available frameworks: https://npmjs.org/browse/keyword/karma-adapter
    frameworks: ["requirejs", "polyfill", "jasmine"],

    // list of files / patterns to load in the browser
    files: [
      "../test-main.js",

      { pattern: "sdk/**/*.js", included: false },
      { pattern: "sdk/**/*.js.map", included: false, watched: false },
      { pattern: "common/**/*.js", included: false },
      { pattern: "common/**/*.js.map", included: false, watched: false },
      { pattern: "node_modules/hosted-utils/**/*.js", included: false, watched: false }
    ],

    proxies: {
      "/base/hosted-utils.js": "/base/node_modules/hosted-utils/index.js",
      "/base/component-lib/": "/base/node_modules/hosted-utils/component-lib/"
    },

    // list of files to exclude
    exclude: [],

    polyfill: ["Map", "es2015"],

    // test results reporter to use
    // possible values: "dots", "progress"
    // available reporters: https://npmjs.org/browse/keyword/karma-reporter
    reporters: config.bamboo ? ["progress"] : ["progress", "coverage", "remap-coverage", "html"],

    preprocessors: {
      // source files, that you wanna generate coverage for
      // do not include tests or libraries
      // (these files will be instrumented by Istanbul)
      "!(node_modules)/**/!(*.spec|test-main).js": ["coverage"]
    },

    coverageReporter: {
      type: "in-memory"
    },

    remapCoverageReporter: {
      "text-summary": null, // to show summary in console
      html: "./coverage/sdk"
    },

    htmlReporter: {
      outputFile: "testResults/sdk/results.html",
      // Optional
      pageTitle: "Unit Tests Results",
      groupSuites: true
    },

    browserDisconnectTimeout: 10000, // default 2000
    browserDisconnectTolerance: 1, // default 0
    browserNoActivityTimeout: 4 * 60 * 1000,//default 10000
    captureTimeout: 4 * 60 * 1000, //default 60000

    // web server port
    port: 9876,

    // enable / disable colors in the output (reporters and logs)
    colors: true,

    // level of logging
    // possible values: DISABLE || ERROR || WARN || INFO || DEBUG
    logLevel: "info",

    // enable / disable watching file and executing tests whenever any file changes
    autoWatch: true,

    // start these browsers
    // available browser launchers: https://npmjs.org/browse/keyword/karma-launcher
    browsers: browsers,

    // Continuous Integration mode
    // if true, Karma captures browsers, runs the tests and exits
    singleRun: true,

    client: {
      requireJsShowNoTimestampsError: "^(?!.*((^/base/hosted-utils.js)|(^/base/component-lib/)))"
    }
  });

  for (var key in config.customLaunchers) {
    var caps = config.customLaunchers[key];
    // Code to support common capabilities
    caps["project"] = "atlas Checkout; SDK Unit tests";
    for (var i in browser_stack_configurations.commonCapabilities) {
      var capability = browser_stack_configurations.commonCapabilities[i];
      caps[i] = caps[i] || capability;
    }
  };
}

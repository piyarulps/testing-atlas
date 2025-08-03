// Karma configuration
// Generated on Sat Mar 12 2016 11:11:18 GMT+0200 (EET)
var browser_stack_configurations = require("../browserstack-browser-configurations.json");

module.exports = function (config) {
  var isBamboo = JSON.stringify(process.env.npm_config_argv).indexOf("--bamboo") > -1;
  var browsers = isBamboo ? browser_stack_configurations.BambooBrowsersArray : ["Chrome"];

  config.set({
    browserStack: {
      username: browser_stack_configurations.browserStackCredentials.username,
      accessKey: browser_stack_configurations.browserStackCredentials.accessKey,
      name: "Paysafe Js Unit: " + new Date().toUTCString(),
      forceLocal: true
    },

    hostname: isBamboo ? "bs-local.com" : "localhost",

    customLaunchers: browser_stack_configurations.customLaunchers,

    // base path that will be used to resolve all patterns (eg. files, exclude)
    basePath: "",

    // frameworks to use
    // available frameworks: https://npmjs.org/browse/keyword/karma-adapter
    frameworks: ["jasmine", "polyfill", "requirejs"],

    // list of files / patterns to load in the browser
    files: [
      "node_modules/jquery/dist/jquery.js",

      { pattern: "api-component-util/test-util.js", included: false },
      { pattern: "common/**/*.js", included: false },
      { pattern: "internal/**/*.js", included: false },
      { pattern: "sdk/**/*.js", included: false },
      { pattern: "node_modules/hosted-utils/**/*.js", included: false, watched: false },
      "../test-main.js",
    ],

    proxies: {
      "/base/hosted-utils.js": "/base/node_modules/hosted-utils/index.js",
      "/base/component-lib/": "/base/node_modules/hosted-utils/component-lib/"
    },

    // list of files to exclude
    exclude: [],

    polyfill: ["Map", "Promise", "es2015"],

    // test results reporter to use
    // possible values: "dots", "progress"
    // available reporters: https://npmjs.org/browse/keyword/karma-reporter
    reporters: isBamboo ? ["progress"] : ["progress", "coverage", "remap-coverage", "html"],

    htmlReporter: {
      outputFile: "dist/testResults/results.html",

      // Optional
      pageTitle: "Unit Tests Results",
      groupSuites: true
    },

    browserDisconnectTimeout: 10000, // default 2000
    browserDisconnectTolerance: 1, // default 0
    browserNoActivityTimeout: 4 * 60 * 1000,//default 10000
    captureTimeout: 4 * 60 * 1000, //default 60000

    preprocessors: {
      // source files, that you wanna generate coverage for
      // do not include tests or libraries
      // (these files will be instrumented by Istanbul)
      "!(node_modules)/**/!(*.spec|test-main|polyfills|test-util).js": ["coverage"],
      "!(node_modules)/**/!(*.spec|test-main|polyfills|test-util).ts": ["coverage"],
    },

    // optionally, configure the reporter
    coverageReporter: {
      type: "in-memory",
      includeAllSources: true,
      check: {
        global: {
          statements: 70,
          branches: 70,
          functions: 70,
          lines: 70
        }
      },
      watermarks: {
        statements: [70, 75],
        functions: [70, 75],
        branches: [70, 75],
        lines: [70, 75]
      }
    },

    remapCoverageReporter: {
      "text-summary": null, // to show summary in console
      html: "./dist/coverage"
    },

    // web server port
    port: 9876,

    // enable / disable colors in the output (reporters and logs)
    colors: true,

    // level of logging
    // possible values: config.LOG_DISABLE || config.LOG_ERROR || config.LOG_WARN || config.LOG_INFO || config.LOG_DEBUG
    logLevel: config.LOG_INFO,

    // enable / disable watching file and executing tests whenever any file changes
    autoWatch: true,

    // start these browsers
    // available browser launchers: https://npmjs.org/browse/keyword/karma-launcher
    browsers: browsers,

    // Continuous Integration mode
    // if true, Karma captures browsers, runs the tests and exits
    singleRun: true,

    concurrency: 1,

    client: {
      jasmine: {
        random: false
      },
      requireJsShowNoTimestampsError: '^(?!.*(^/base/component-lib/|^/base/hosted-utils.js))'
    }
  });
  for (var key in config.customLaunchers) {
    var caps = config.customLaunchers[key];
    // Code to support common capabilities
    caps["project"] = "Paysafe.js; Unit tests";
    for (var i in browser_stack_configurations.commonCapabilities) {
      var capability = browser_stack_configurations.commonCapabilities[i];
      caps[i] = caps[i] || capability;
    }
  };
}

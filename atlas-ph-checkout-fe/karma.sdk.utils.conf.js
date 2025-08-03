var browser_stack_configurations = require("../browserstack-browser-configurations.json");

module.exports = function (config) {
  var browsers = config.bamboo ? browser_stack_configurations.CheckoutBambooBrowsersArray : ["PhantomJS"];

  config.set({
    browserStack: browser_stack_configurations.browserStackCredentials,

    customLaunchers: browser_stack_configurations.customLaunchers,

    // base path that will be used to resolve all patterns (eg. files, exclude)
    basePath: "",

    // frameworks to use
    // available frameworks: https://npmjs.org/browse/keyword/karma-adapter
    frameworks: ["jasmine", "requirejs"],

    // list of files / patterns to load in the browser
    files: [
      "./test-main.js",

      { pattern: "sdk/**/*.js", included: false },
      { pattern: "sdk/**/*.js.map", included: false, watched: false },
      { pattern: "common/**/*.js", included: false },
      { pattern: "common/**/*.js.map", included: false, watched: false },
      { pattern: "utils/**/*.js", included: false },
      { pattern: "utils/**/*.js.map", included: false, watched: false }
    ],

    proxies: {
      "/base/utils": "/base/utils/index",
      "/base/component-lib/": "/base/utils/component-lib/"
    },

    // list of files to exclude
    exclude: [],

    // test results reporter to use
    // possible values: "dots", "progress"
    // available reporters: https://npmjs.org/browse/keyword/karma-reporter
    reporters: ["progress", "coverage", "karma-remap-istanbul"],

    browserDisconnectTimeout: 10000, // default 2000
    browserDisconnectTolerance: 1, // default 0
    browserNoActivityTimeout: 4 * 60 * 1000,//default 10000
    captureTimeout: 4 * 60 * 1000, //default 60000

    preprocessors: {
      // source files, that you wanna generate coverage for
      // do not include tests or libraries
      // (these files will be instrumented by Istanbul)
      "!(node_modules)/**/!(*.spec|test-main).js": ["coverage"]
    },

    remapIstanbulReporter: {
      remapOptions: {}, //additional remap options
      reportOptions: {}, //additional report options
      reports: {
        lcovonly: './coverage/lcov-sdk-utils.info',
        html: './coverage/sdk-utils-html/'
      }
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
    singleRun: true
  });
}
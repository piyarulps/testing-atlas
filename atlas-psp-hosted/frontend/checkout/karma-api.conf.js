// Karma configuration
var browser_stack_configurations = require("../browserstack-browser-configurations.json");
var karmaMiddleware = require("../karma-middleware-handler.js");
var packageJson = require("./package.json");

module.exports = function (config) {
  var browsers = config.bamboo ? browser_stack_configurations.CheckoutBambooBrowsersArray : ["ChromeHeadless"];

  var version = packageJson.version.replace(/^(\d+.\d+.\d+).+$/, "$1");
  var urlWithVersion = "/checkout/" + version;
  var proxies = {
    "/checkout/common/credit-cards.js": "/base/common/credit-cards.js",
    "/checkout/v1/latest/": "/base/checkout/dist/"
  };
  proxies[urlWithVersion] = "/base/checkout/dist/";

  config.set({
    browserStack: {
      name: "atlas Checkout API: " + new Date().toUTCString(),
      ... browser_stack_configurations.browserStackCredentials,
      forceLocal: true
    },

    customLaunchers: browser_stack_configurations.customLaunchers,

    // base path that will be used to resolve all patterns (eg. files, exclude)
    // basePath is set like this so that frontend/common/credit-cards.js can be served properly
    basePath: "../",

    // frameworks to use
    // available frameworks: https://npmjs.org/browse/keyword/karma-adapter
    frameworks: ["requirejs", "polyfill", "jasmine"],

    // list of files / patterns to load in the browser
    files: [
      "./test-main.js",
      { pattern: "./checkout/dist/atlas.checkout.min.js", included: true },
      { pattern: "./checkout/dist/*", included: false, served: true, watched: false, cached: true },
      { pattern: "./common/credit-cards.js", included: false, served: true, watched: false, cached: true },
      { pattern: "./checkout/api-test/*.api.spec.js", included: false },
    ],

    // list of files to exclude
    exclude: [
      "./checkout/dist/atlas.checkout.3ds.min.js"
    ],

    polyfill: ["es2018"],

    // test results reporter to use
    // possible values: "dots", "progress"
    // available reporters: https://npmjs.org/browse/keyword/karma-reporter
    reporters: ["progress", "html"],

    htmlReporter: {
      outputFile: "./checkout/testResults/api/results.html",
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
    autoWatch: false,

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
      }
    },

    proxies: proxies,

    middleware: ["custom"],
    plugins: [
      "karma-*",
      {
        "middleware:custom": ["factory", function (config) {
          return function (request, response, next) {
            return karmaMiddleware.handleResponses(request, response)
          }
        }]
      }
    ]
  });

  for (var key in config.customLaunchers) {
    var caps = config.customLaunchers[key];
    // Code to support common capabilities
    caps["project"] = "atlas Checkout; API tests";
    for (var i in browser_stack_configurations.commonCapabilities) {
      var capability = browser_stack_configurations.commonCapabilities[i];
      caps[i] = caps[i] || capability;
    }
  };
}

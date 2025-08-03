// Karma configuration
var browser_stack_configurations = require("../browserstack-browser-configurations.json");
var karmaMiddleware = require("../karma-middleware-handler.js");
var packageJson = require("./package.json");

module.exports = function (config) {
  var browsers = config.bamboo ? browser_stack_configurations.CheckoutBambooBrowsersArray : ["Chrome"];

  var version = packageJson.version.replace(/^(\d+.\d+.\d+).+$/, "$1");
  var urlWithVersion = "/checkout/" + version;
  var proxies = {
    "/checkout/common/credit-cards.js": "/base/common/credit-cards.js",
    "/checkout/v1/latest/": "/base/checkout/dist/"
  };
  proxies[urlWithVersion] = "/base/checkout/dist/";

  config.set({
    browserStack: browser_stack_configurations.browserStackCredentials,

    customLaunchers: browser_stack_configurations.customLaunchers,

    // base path that will be used to resolve all patterns (eg. files, exclude)
    // basePath is set like this so that frontend/common/credit-cards.js can be served properly
    basePath: "../",

    // frameworks to use
    // available frameworks: https://npmjs.org/browse/keyword/karma-adapter
    frameworks: ["jasmine", "requirejs"],

    // list of files / patterns to load in the browser
    files: [
      "./test-main.js",
      { pattern: "./checkout/dist/atlas.checkout.min.js", included: true },
      { pattern: "./checkout/dist/*", included: false, served: true, watched: false, cached: true },
      { pattern: "./common/credit-cards.js", included: false, served: true, watched: false, cached: true },
      { pattern: "./checkout/api-test/*api.spec.js", included: false },
    ],

    // list of files to exclude
    exclude: [
      "./checkout/dist/atlas.checkout.3ds.min.js"
    ],

    // test results reporter to use
    // possible values: "dots", "progress"
    // available reporters: https://npmjs.org/browse/keyword/karma-reporter
    reporters: ["progress", "html", "junit"],

    htmlReporter: {
      outputFile: "checkout/dist/testResults/API/results.html",

      // Optional 
      pageTitle: "API Tests result",
      groupSuites: true
    },

    junitReporter: {
      outputDir: "checkout/dist/testResults/api", // results will be saved as $outputDir/$browserName.xml
      outputFile: undefined, // if included, results will be saved as $outputDir/$browserName/$outputFile 
      suite: "ApiTests", // suite will become the package name attribute in xml testsuite element 
      useBrowserName: true, // add browser name to report and classes names 
      nameFormatter: undefined, // function (browser, result) to customize the name attribute in xml testcase element 
      classNameFormatter: undefined, // function (browser, result) to customize the classname attribute in xml testcase element 
      properties: {} // key value pair of properties to add to the <properties> section of the report 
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
    // possible values: config.LOG_DISABLE || config.LOG_ERROR || config.LOG_WARN || config.LOG_INFO || config.LOG_DEBUG
    logLevel: config.LOG_INFO,

    // enable / disable watching file and executing tests whenever any file changes
    autoWatch: false,

    // start these browsers
    // available browser launchers: https://npmjs.org/browse/keyword/karma-launcher
    browsers: browsers,

    // Continuous Integration mode
    // if true, Karma captures browsers, runs the tests and exits
    singleRun: true,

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
}

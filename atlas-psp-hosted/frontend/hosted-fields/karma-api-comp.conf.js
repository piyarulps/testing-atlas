// Karma configuration
var browser_stack_configurations = require("../browserstack-browser-configurations.json");
var karmaMiddleware = require("../karma-middleware-handler.js")
var packageJson = require("./package.json")

module.exports = function (config) {
  // possible values : Firefox, Chrome, Edge, IE
  var browsers = ["Firefox"];

  var version = packageJson.version.replace(/^(\d+.\d+.\d+).+$/, "$1")
  var internalsUrl = "/js/" + version + "/internal/index.html"
  var noCardsUrl = "/no-credit-cards/js/" + version + "/internal/index.html"
  var proxies = {
    "/js/common/credit-cards.js": "/base/common/credit-cards.js"
  }
  var hostname = "localhost"
  proxies[internalsUrl] = "/base/hosted-fields/dist/index.html"
  proxies[noCardsUrl] = "/base/hosted-fields/dist/index.html"

  if (JSON.stringify(process.env.npm_config_argv).indexOf("--bamboo") > -1) {
    browsers = browser_stack_configurations.BambooBrowsersArray;
    hostname = "bs-local.com"
  }

  var testName = "Paysafe Js " + (JSON.stringify(process.env.npm_config_argv).indexOf("--api") > -1 ? "API: " : "Component: ");
  config.set({
    browserStack: {
      username: browser_stack_configurations.browserStackCredentials.username,
      accessKey: browser_stack_configurations.browserStackCredentials.accessKey,
      name: testName + new Date().toUTCString(),
      forceLocal: true
    },

    customLaunchers: browser_stack_configurations.customLaunchers,

    hostname: hostname,

    // base path that will be used to resolve all patterns (eg. files, exclude)
    // basePath is set like this so that frontend/common/credit-cards.js can be served properly
    basePath: "../",

    // frameworks to use
    // available frameworks: https://npmjs.org/browse/keyword/karma-adapter
    frameworks: ["jasmine", "requirejs"],

    // list of files / patterns to load in the browser
    files: [
      "./test-main.js",
      { pattern: "./hosted-fields/dist/paysafe.min.js", included: true },
      { pattern: "./hosted-fields/dist/index.html", included: false, served: true, watched: false, cached: true },
      { pattern: "./common/credit-cards.js", included: false, served: true, watched: false, cached: true },
      {
        pattern: config.api ?
          "./hosted-fields/api-test/*api.spec.js" :
          "./hosted-fields/component-test/*comp.spec.js",
        included: false
      },
      {
        pattern: config.api ?
          "./hosted-fields/api-test/*api.spec.js.map" :
          "./hosted-fields/component-test/*comp.spec.js.map",
        included: false,
        watched: false
      },
      {
        pattern: config.api ?
          "./hosted-fields/api-test/*api.spec.ts" :
          "./hosted-fields/component-test/*comp.spec.ts",
        included: false
      },
      { pattern: "./hosted-fields/api-component-util/*.ts", included: false },
      { pattern: "./hosted-fields/api-component-util/*.js", included: false },
      { pattern: "./hosted-fields/api-component-util/*.js.map", included: false, watched: false }
    ],

    // list of files to exclude
    exclude: [],

    // test results reporter to use
    // possible values: "dots", "progress"
    // available reporters: https://npmjs.org/browse/keyword/karma-reporter
    reporters: ["progress", "html"],

    htmlReporter: {
      outputFile: config.api ? "hosted-fields/dist/testResults/API/results.html" : "hosted-fields/dist/testResults/component/results.html",

      // Optional
      pageTitle: config.api ? "API Tests result" : "Component Tests Results",
      groupSuites: true
    },

    junitReporter: {
      outputDir: config.api ? "hosted-fields/dist/testResults/api" : "hosted-fields/dist/testResults/component", // results will be saved as $outputDir/$browserName.xml
      outputFile: undefined, // if included, results will be saved as $outputDir/$browserName/$outputFile
      suite: config.api ? "ApiTests" : "ComponentTests", // suite will become the package name attribute in xml testsuite element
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

    concurrency: 1,

    proxies: proxies,

    proxyValidateSSL: false,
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
    ],

    client: {
      jasmine: {
        random: false
      }
    }
  });

  for (var key in config.customLaunchers) {
    var caps = config.customLaunchers[key];
    caps["project"] = "Paysafe.js;" + config.api ? "API tests" : "Component tests";
    // Code to support common capabilities
    for (var i in browser_stack_configurations.commonCapabilities) {
      var capability = browser_stack_configurations.commonCapabilities[i];
      caps[i] = caps[i] || capability;
    }
  };
}

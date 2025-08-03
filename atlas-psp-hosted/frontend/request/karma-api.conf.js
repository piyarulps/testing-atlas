// Karma configuration
var browser_stack_configurations = require("../browserstack-browser-configurations.json");
var karmaMiddleware = require("../karma-middleware-handler.js");
var packageJson = require("./package.json");

module.exports = function (config) {
  var browsers = config.bamboo ? browser_stack_configurations.RequestSDKBrowsersArray : ["ChromeHeadless"];

  var version = packageJson.version.replace(/^(\d+.\d+.\d+).+$/, "$1");
  var urlWithVersion = "/request/" + version + "/";
  var proxies = {
    "/request/v1/latest/": "/base/request/dist/"
  };
  proxies[urlWithVersion] = "/base/request/dist/";

  var testDir = undefined;
  if (config.firstRound) {
    testDir = "first-round";
  } else if (config.secondRound) {
    testDir = "second-round";
  } else {
    throw "Error, specify round.";
  }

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
      { pattern: "./request/dist/atlas.request.min.js", included: true },
      { pattern: "./request/dist/*", included: false, served: true, watched: false, cached: true },
      { pattern: `./request/api-test/${testDir}/*.api.spec.js`, included: false },
      { pattern: "./request/api-test/api-test-util.js", included: false }
    ],

    // test results reporter to use
    // possible values: "dots", "progress"
    // available reporters: https://npmjs.org/browse/keyword/karma-reporter
    reporters: config.bamboo ? ["progress"] : ["progress", "html"],

    htmlReporter: {
      outputFile: "request/dist/testResults/API/results.html",

      // Optional 
      pageTitle: "API Tests result",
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
    ],

    client: {
      jasmine: {
        random: false
      }
    }
  });
  for (var key in config.customLaunchers) {
    var caps = config.customLaunchers[key];
    // Code to support common capabilities
    caps["project"] = "atlas Request; API tests";
    for (var i in browser_stack_configurations.commonCapabilities) {
      var capability = browser_stack_configurations.commonCapabilities[i];
      caps[i] = caps[i] || capability;
    }
  };
}

var browser_stack_configurations = require("../browserstack-browser-configurations.json");

module.exports = function (config) {
  // ng test does not support custom options anymore ;(
  var browsers = config.buildWebpack.options.environment === "bamboo" ? browser_stack_configurations.CheckoutBambooBrowsersArray : ["ChromeHeadless"];
  config.set({
    browserStack: {
      name: "atlas Checkout Internal: " + new Date().toUTCString(),
      ... browser_stack_configurations.browserStackCredentials,
    },

    customLaunchers: browser_stack_configurations.customLaunchers,

    basePath: "",
    frameworks: ["jasmine", "@angular-devkit/build-angular"],
    plugins: [
      require("karma-jasmine"),
      require("karma-chrome-launcher"),
      require("karma-coverage-istanbul-reporter"),
      require("karma-htmlfile-reporter"),
      require("karma-browserstack-launcher"),
      require("@angular-devkit/build-angular/plugins/karma")
    ],
    client:{
      clearContext: true // leave Jasmine Spec Runner output visible in browser
    },
    mime: {
      "text/x-typescript": ["ts"]
    },

    reporters: config.buildWebpack.options.environment !== "bamboo"
              ? ["progress", "coverage-istanbul", "html"]
              : ["progress"],


    coverageIstanbulReporter: {
      dir: require('path').join(__dirname, 'coverage'), reports: [ "html", "lcovonly" ],
      fixWebpackSourcePaths: true,
      dir: "./coverage/internal"
    },

    htmlReporter: {
      outputFile: "./testResults/internal/results.html",
      pageTitle: "Unit Tests Results",
      groupSuites: true
    },

    port: 9876,
    colors: true,
    logLevel: "info",
    autoWatch: true,
    browsers: browsers,
    singleRun: true,
    browserDisconnectTimeout: 10000, // default 2000
    browserDisconnectTolerance: 1, // default 0
    browserNoActivityTimeout: 4 * 60 * 1000,//default 10000
    captureTimeout: 4 * 60 * 1000, //default 60000,
    concurrency: 2
  });

  for (var key in config.customLaunchers) {
    var caps = config.customLaunchers[key];
    // Code to support common capabilities
    caps["project"] = "atlas Checkout; Internal Unit tests";
    for (var i in browser_stack_configurations.commonCapabilities) {
      var capability = browser_stack_configurations.commonCapabilities[i];
      caps[i] = caps[i] || capability;
    }
  };
};

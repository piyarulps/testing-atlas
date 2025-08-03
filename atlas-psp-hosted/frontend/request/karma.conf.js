var browser_stack_configurations = require("../browserstack-browser-configurations.json");

module.exports = function (config) {
  var browsers = config.bamboo ? browser_stack_configurations.RequestSDKBrowsersArray : ["ChromeHeadless"];

  config.set({
    browserStack: browser_stack_configurations.browserStackCredentials,

    customLaunchers: browser_stack_configurations.customLaunchers,

    basePath: "",

    frameworks: ["jasmine", "requirejs"],

    files: [
      "../test-main.js",
      { pattern: "common/**/*.js", included: false },
      { pattern: "common/**/*.js.map", included: false, watched: false },
      { pattern: "sdk/**/*.js", included: false },
      { pattern: "sdk/**/*.js.map", included: false, watched: false },
      { pattern: "sdk/**/*.ts", included: false },
      { pattern: "node_modules/hosted-utils/**/*.js", included: false, watched: false }
    ],

    proxies: {
      "/base/hosted-utils.js": "/base/node_modules/hosted-utils/index.js",
      "/base/component-lib/": "/base/node_modules/hosted-utils/component-lib/"
    },

    browserDisconnectTimeout: 10000,
    preprocessors: {
      "!(node_modules)/**/!(*.spec|test-main|polyfills|test-util).js": ["coverage"]
    },

    exclude: [],

    reporters: config.bamboo ? ["progress"] : ["progress", "coverage", "remap-coverage", "html"],
    htmlReporter: {
      outputFile: "dist/testResults/results.html",

      pageTitle: "Unit Tests Results",
      groupSuites: true
    },

    browserDisconnectTolerance: 1,
    browserNoActivityTimeout: 4 * 60 * 1000,

    captureTimeout: 4 * 60 * 1000,

    coverageReporter: {
      type: "in-memory"
    },

    remapCoverageReporter: {
      "text-summary": null, // to show summary in console
      html: "./coverage/sdk"
    },

    port: 9876,
    colors: true,
    logLevel: "info",
    autoWatch: true,
    browsers: browsers,
    singleRun: true,

    client: {
      requireJsShowNoTimestampsError: "^(?!.*((^/base/hosted-utils.js)|(^/base/component-lib/)))",
      jasmine: {
        random: false
      }
    }
  });
  for (var key in config.customLaunchers) {
    var caps = config.customLaunchers[key];
    // Code to support common capabilities
    caps["project"] = "atlas Request; Unit tests";
    for (var i in browser_stack_configurations.commonCapabilities) {
      var capability = browser_stack_configurations.commonCapabilities[i];
      caps[i] = caps[i] || capability;
    }
  };
}

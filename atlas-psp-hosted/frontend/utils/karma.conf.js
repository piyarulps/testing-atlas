var browser_stack_configurations = require("../browserstack-browser-configurations.json");
const path = require('path');

module.exports = function (config) {
  var browsers = config.bamboo ? browser_stack_configurations.BambooBrowsersArray : ["ChromeHeadless"];

  config.set({
    browserStack: {
      name: "Hosted Utils: " + new Date().toUTCString(),
      ... browser_stack_configurations.browserStackCredentials,
    },

    customLaunchers: browser_stack_configurations.customLaunchers,

    // base path that will be used to resolve all patterns (eg. files, exclude)
    basePath: "",

    // frameworks to use
    // available frameworks: https://npmjs.org/browse/keyword/karma-adapter
    frameworks: ["jasmine", "requirejs", "karma-typescript"],

    // list of files / patterns to load in the browser
    files: [
      "component-test/polyfills.ts",
      "../test-main.js",
      "../common/credit-cards.js",

      { pattern: "component-lib/**/*.js", included: false },
      { pattern: "component-lib/**/*.js.map", included: false },
      { pattern: "component-test/**/*.js", included: false },
      { pattern: "component-test/**/*.js.map", included: false }
    ],

    // list of files to exclude
    exclude: [],

    // test results reporter to use
    // possible values: "dots", "progress"
    // available reporters: https://npmjs.org/browse/keyword/karma-reporter
    reporters: config.bamboo ? ["progress"] : ["progress", "coverage", "remap-coverage", "html"],

    htmlReporter: {
      outputFile: "dist/testResults/results.html",

      // Optional
      pageTitle: "Unit Tests Results",
      groupSuites: true
    },

    hostname: config.bamboo ? "bs-local.com" : "localhost",
    concurrency: 1,
    browserDisconnectTimeout: 10000, // default 2000
    browserDisconnectTolerance: 1, // default 0
    browserNoActivityTimeout: 4 * 60 * 1000,//default 10000
    captureTimeout: 4 * 60 * 1000, //default 60000,

    preprocessors: {
      // source files, that you wanna generate coverage for
      // do not include tests or libraries
      // (these files will be instrumented by Istanbul)
      "!(node_modules)/**/!(*.spec|test-main|test-utilities).js": ["coverage"],
      "!(node_modules)/**/!(*.spec|test-main|polyfills|test-util|test-utilities).ts": ["coverage"],
      "**/*.ts": "karma-typescript"
    },

    // optionally, configure the reporter
    coverageReporter: {
      check: {
        global: {
          statements: 70,
          branches: 65,
          functions: 52,
          lines: 70
        }
      },
      type: "in-memory"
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

    proxies: {
      '/acs': 'http://testAcs.com',
      "/threedsecure/js/latest/atlas.threedsecure.min.js": "/absolute" +  path.resolve('./component-test/3-d-secure-v2/threedsecure.util.spec.js')
    },

    karmaTypescriptConfig: {
      compilerOptions: {
        "baseUrl": ".",
        lib: ["es2015", "dom"],
        paths: {
          "component-lib/*": [ "component-lib/*" ],
          "component-test/*": [ "component-test/*" ]
        }
      }
    },

    client: {
      jasmine: {
        random: false
      }
    }
  });

  for (var key in config.customLaunchers) {
    var caps = config.customLaunchers[key];
    // Code to support common capabilities
    caps["project"] = "atlas Utils; Unit tests";
    for (var i in browser_stack_configurations.commonCapabilities) {
      var capability = browser_stack_configurations.commonCapabilities[i];
      caps[i] = caps[i] || capability;
    }
    caps.project = "Hosted Utils"
  };
}

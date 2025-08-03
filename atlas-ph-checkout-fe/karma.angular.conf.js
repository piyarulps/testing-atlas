var browser_stack_configurations = require("../atlas-psp-hosted/frontend/browserstack-browser-configurations.json");

module.exports = function (config) {
  var browsers = config.bamboo ? browser_stack_configurations.CheckoutBambooBrowsersArray : ["PhantomJS"];

  config.set({
    browserStack: browser_stack_configurations.browserStackCredentials,

    customLaunchers: browser_stack_configurations.customLaunchers,

    basePath: "",
    frameworks: ["jasmine", "@angular-devkit/build-angular"],
    plugins: [
      require("karma-jasmine"),
      require("karma-chrome-launcher"),
      require("karma-phantomjs-launcher"),
      require("karma-jasmine-html-reporter"),
      require("karma-coverage-istanbul-reporter"),
      require("karma-browserstack-launcher"),
      require("@angular-devkit/build-angular/plugins/karma")
    ],
    client:{
      clearContext: false // leave Jasmine Spec Runner output visible in browser
    },
    browserConsoleLogOptions: {
      level: 'log',
      format: '%m',
      terminal: true
    },
    files: [
      { pattern: "./internal/src/test.ts", watched: false }
    ],
    preprocessors: {
      "./internal/src/test.ts": ["@angular-devkit/build-angular"]
    },
    mime: {
      "text/x-typescript": ["ts","tsx"]
    },
    coverageIstanbulReporter: {
      reports: ["html", "lcovonly"],
      fixWebpackSourcePaths: true,
      dir: "./coverage"
    },
    
    reporters: config.angularCli && config.angularCli.codeCoverage
              ? ["progress", "coverage-istanbul"]
              : ["progress", "kjhtml"],
    port: 9876,
    colors: true,
    logLevel: config.LOG_INFO,
    autoWatch: true,
    browsers: browsers,
    singleRun: false,
    browserDisconnectTimeout: 10000, // default 2000
    browserDisconnectTolerance: 1, // default 0
    browserNoActivityTimeout: 4 * 60 * 1000,//default 10000
    captureTimeout: 4 * 60 * 1000 //default 60000
  });
};

var { SpecReporter } = require("jasmine-spec-reporter");
var jasmineReporters = require("jasmine-reporters");
var HTMLReport = require("protractor-html-reporter");
var browserStackCredentials = require("../browserstack-browser-configurations.json")
  .browserStackCredentials;
var browser_stack_configurations = require("../end-to-end-browserstack-configurations.json");
var browserstack = require("browserstack-local");

exports.config = {
  allScriptsTimeout: 30000,
  getPageTimeout: 30000,

  specs: ["./internal/e2e/**/*.e2e-spec.ts"],
  baseUrl: "http://127.0.0.1:4000/",
  framework: "jasmine",
  jasmineNodeOpts: {
    showColors: true,
    defaultTimeoutInterval: 30000,
    print: function() {}
  },

  client: {
    jasmine: {
      random: false
    }
  },

  onPrepare: function() {
    require("ts-node").register({
      project: "internal/e2e/tsconfig.e2e.json"
    });

    var log4js = require('log4js');
    var logFileName = new Date().toUTCString().replace(/[\s,:]/g, "_");
    log4js.configure({
      appenders: {
        multi: {
          type: 'multiFile',
          base: 'logs/',
          property: 'categoryName',
          extension: `-${logFileName}.log`,
          keepFileExt: true
        }
      },
      categories: {
        default: { appenders: [ 'multi' ], level: 'debug' }
      }
    });

    jasmine.getEnv().addReporter(
      new SpecReporter({
        displayFailuresSummary: true,
        displayFailuredSpec: true,
        displaySuiteNumber: true,
        displaySpecDuration: true,
        displayStacktrace: true,
      })
    );

    jasmine.getEnv().addReporter({
      suiteStarted: (result) => {
        browser.getCapabilities().then(caps => {
          var browserName = caps.get("browserName");
          log4js.getLogger(browserName).info(`Suite started: ${result.fullName}`);
        });
      },
      suiteDone: (result) => {
        browser.getCapabilities().then(caps => {
          var browserName = caps.get("browserName");
          log4js.getLogger(browserName).info(`Suite finished: ${result.fullName}`);
        });
      },
      specStarted: (result) => {
        browser.getCapabilities().then(caps => {
          var browserName = caps.get("browserName");
          log4js.getLogger(browserName).info(result.fullName);
        });
      }
    })

    jasmine.getEnv().addReporter(
      new jasmineReporters.JUnitXmlReporter({
        consolidateAll: true,
        savePath: "./testResults/e2e",
        filePrefix: "xmlresults"
      })
    );
  },

  onComplete: function() {
    var capsPromise = browser.getCapabilities();

    capsPromise.then(function(caps) {
      var browserName = caps.get("browserName");
      var browserVersion = caps.get("version");

      testConfig = {
        reportTitle: "Test Execution Report",
        outputPath: "./testResults/e2e",
        testBrowser: browserName,
        browserVersion: browserVersion,
        outputFilename: `${browserName}-${new Date().toUTCString()}.html`,
        screenshotsOnlyOnFailure: true,
        screenshotPath: './screenshots'
      };
      new HTMLReport().from("./testResults/e2e/xmlresults.xml", testConfig);
    });
  }
};

if (process.argv.join("").indexOf("bamboo") > 0) {
  exports.config.jasmineNodeOpts.defaultTimeoutInterval = 15000;
  exports.config.directConnect = false;
  exports.config.multiCapabilities = browser_stack_configurations.capabilities;
  // Code to support common capabilities
  exports.config.multiCapabilities.forEach(function(caps) {
    for (var i in browser_stack_configurations.commonCapabilities) {
      var config = browser_stack_configurations.commonCapabilities[i];
      caps[i] = caps[i] || config;
    }
    caps.name =
    `Paysafe Checkout E2E ${caps.browserName}: ` + new Date().toUTCString();
  });

  exports.config.beforeLaunch = function() {
    console.log("Connecting local");
    var path = require("path");
    return new Promise(function(resolve, reject) {
      exports.bs_local = new browserstack.Local();
      console.warn("Loading with proxy.");
      console.warn("MUST ADD proxy.pac file to this folder.");
      console.warn("Download proxy.pac from Windows -> Proxy -> Script address");
      exports.bs_local.start(
        {
          key: browserStackCredentials.accessKey,
          "pac-file": path.join(__dirname, "./proxy.pac"),
          "forceLocal": "true"
        },
        function(error) {
          if (error) return reject(error);
          console.log("Connected. Now testing...");
          resolve();
        }
      );
    });
  };
  exports.config.afterLaunch = function() {
    return new Promise(function(resolve, reject) {
      exports.bs_local.stop(resolve);
    });
  };
  exports.config.seleniumAddress = "http://hub-cloud.browserstack.com/wd/hub";
  exports.config.baseUrl= "http://bs-local.com:4000/";
} else if (process.argv.join("").indexOf("debug") > 0) {
  exports.config.directConnect = true;
  exports.config.capabilities = {
    browserName: "chrome"
  };
} else {
  exports.config.directConnect = true;
  exports.config.capabilities = {
    browserName: "chrome",
    chromeOptions: {
      args: ["--headless", "--disable-gpu", "--log-level=3"]
    }
  };
}

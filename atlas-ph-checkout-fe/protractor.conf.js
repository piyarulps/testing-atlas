const { SpecReporter } = require("jasmine-spec-reporter");
var browserStackCredentials = require("../browserstack-browser-configurations.json").browserStackCredentials;
var browser_stack_configurations = require("../end-to-end-browserstack-configurations.json");
var browserstack = require("browserstack-local");

browser_stack_configurations.forEach((browser) => {
  browser["browserstack.user"] = browserStackCredentials.username;
  browser["browserstack.key"] = browserStackCredentials.accessKey;
  browser["project"] = "Atlas Checkout";
});

exports.config = {
  allScriptsTimeout: 30000,
  getPageTimeout: 30000,

  specs: [
    "./internal/e2e/**/*.e2e-spec.ts"
  ],
  baseUrl: "http://localhost:4000",
  framework: "jasmine",
  jasmineNodeOpts: {
    showColors: true,
    defaultTimeoutInterval: 30000,
    print: function() {}
  },

  onPrepare: function() {
    require("ts-node").register({
      project: "internal/e2e/tsconfig.e2e.json"
    });
    jasmine.getEnv().addReporter(new SpecReporter({ spec: { displayStacktrace: true } }));
  }
};

if (process.argv.join("").indexOf("bamboo") > 0) {
  exports.config.directConnect = false;
  exports.config.multiCapabilities = browser_stack_configurations;
  exports.config.beforeLaunch = function() {
    console.log("Connecting local");
    return new Promise(function(resolve, reject){
      exports.bs_local = new browserstack.Local();
      exports.bs_local.start({
        "key": browserStackCredentials.accessKey
      }, function(error) {
        if (error) return reject(error);
        console.log("Connected. Now testing...");
        resolve();
      });
    });
  };
  exports.config.afterLaunch = function() {
    return new Promise(function(resolve, reject){
      exports.bs_local.stop(resolve);
    });
  };
  exports.config.seleniumAddress = "http://hub-cloud.browserstack.com/wd/hub";
} else {
  exports.config.directConnect = true;
  exports.config.capabilities = {
    "browserName": "chrome"
  };
}

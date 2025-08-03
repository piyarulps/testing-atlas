var path = require("path");
const argv = require('./argv.js').argv;

const envUrls = {
  "local": "http://localhost:4200/portal",
  "mtl-dev": "https://businessportal.dev.mtl.paysafecorp.com/portal#/login",
  "mtl-qa": "https://api.qa.atlas.com/checkout/v2/demo-store/index.html",
  "mtl-prep": "https://api.prep.atlas.com/checkout/v2/demo-store/index.html"
}
exports.config = {
  SELENIUM_PROMISE_MANAGER: true,
  allScriptsTimeout: 30000,
  //baseUrl: envUrls[argv.protractorEnv],
    specs: [
        //'./../e2e-test/**/login-management.e2e-spec.ts',
       //'./../e2e-test/**/addanddeletebankvippreffered.e2e-spec.ts',
       //'./../e2e-test/**/withdrawvippreffered.e2e-spec.ts',
       //'./../e2e-test/**/vippreferred-enrollment-e2e-spec.ts',
       './../e2e-test/**/skrillqco.e2e-spec.ts',
       //'./../e2e-test/**/paysafecard.e2e-spec.ts',
       //'./../e2e-test/**/paysafecash.e2e-spec.ts',
        //'./../e2e-test/**/addnewaddress.e2e-spec.ts',
        //'./../e2e-test/**/checkoutvippreferred.e2e-spec.ts',
        //'./../e2e-test/**/loginlogut.e2e-specs.ts'
    ],
    capabilities: {
      'browserName': 'chrome',
      'chromeOptions': {
      'args': ['--disable-web-security']
      }
    },
    // capabilities: {
    //   'browserName': 'firefox'
    // },
  //baseUrl: 'https://api.preprod.atlas.com/checkout/v2/demo-store/index.html',
  baseUrl: 'https://api.qa.atlas.com/checkout/v2/demo-store/index.html',
  framework: 'jasmine2',
  jasmineNodeOpts: {
    showColors: true,
    defaultTimeoutInterval: 120000,
    displaySuccessful: true,
    displayFailed: true,
    isVerbose: true,
    stopOnFailure: false,
  },
    onPrepare() {
        require('ts-node').register({
            project: path.join(__dirname, "../tsconfig.e2e.json")      
        });
    }
}

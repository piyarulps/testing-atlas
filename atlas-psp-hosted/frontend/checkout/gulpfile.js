let gulp = require("gulp");
let del = require("del");
let fs = require("fs-extra");
var exec = require("child_process").execSync

let frontendBuildHandler = require("../frontend-build-handler");

gulp.task("buildCheckout", function () {
  return new Promise(function(resolve, reject) {
    frontendBuildHandler.build("checkout", fs);
    resolve();
  });
});

gulp.task("copyAngularDist", function () {
  return new Promise(function(resolve, reject) {
    frontendBuildHandler.copyAllAssets("./internal/dist/", "./dist/", fs);
    resolve();
  });
});

gulp.task("cleanDist", async function () {
  await  del("./testResults/e2e/**", {force: true});
  await del("./dist/**", { force: true });
  return del("./internal/dist/**", { force: true });
});

gulp.task("runAllTests", async function () {
  exec("npm run test.sdk && npm run test.api && npm run test.internal", {stdio: 'inherit'});
  exec('git clean -fX --exclude="!frontend/checkout/local.log"');
  exec("npm run test.e2e", {stdio: 'inherit'});
});

gulp.task("runAllBambooTests", async function () {
  exec("npm run test.sdk.bamboo && npm run test.internal.bamboo && npm run test.api.bamboo", {stdio: 'inherit'});
  exec('git clean -fX --exclude="!frontend/checkout/local.log"');
  exec("npm run test.e2e.bamboo", {stdio: 'inherit'});
});
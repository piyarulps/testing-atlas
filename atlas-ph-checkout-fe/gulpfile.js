
let gulp = require("gulp");
let fs = require("fs-extra");
let exec = require("child_process").execSync;
let replace = require('gulp-replace');
let plugins = require('gulp-load-plugins')();
let frontendBuildHandler = require("../atlas-psp-hosted/frontend/frontend-build-handler");

// Using dynamic import for 'del'
gulp.task("cleanDist", async function () {
  const { deleteAsync } = await import('del');
  return deleteAsync("./dist/**", { force: true });
});

gulp.task("buildCheckout", function () {
  // Set the NODE_OPTIONS to use the legacy OpenSSL provider
  process.env.NODE_OPTIONS = '--openssl-legacy-provider';

  try {
    exec("npm run package.all", { stdio: 'inherit' });
  } catch (error) {
    console.error("Error during npm run package.all:", error.message);
    throw error;
  }
});

gulp.task("copyAngularDist", function () {
  frontendBuildHandler.copyAllAssets("./internal/dist/", "./dist/", fs)
});

gulp.task("rewrite.utils.lcov.sf.path", function () {
  return gulp.src(['./coverage/lcov-sdk-utils.info'])
    .pipe(replace('SF:', "SF:checkout/"))
    .pipe(gulp.dest('./coverage/'));
});

// Define the default task
gulp.task("default", gulp.series("cleanDist", "buildCheckout", "copyAngularDist", "rewrite.utils.lcov.sf.path"));
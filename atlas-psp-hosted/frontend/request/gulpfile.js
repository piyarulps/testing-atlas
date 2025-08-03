var gulp = require("gulp")
var fs = require("fs-extra")
var frontendBuildHandler = require("../frontend-build-handler")

gulp.task("buildRequest", function() {
  return new Promise(function(resolve, reject) {
    frontendBuildHandler.build("request", fs);
    resolve();
  });
});

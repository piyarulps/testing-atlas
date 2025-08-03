var gulp = require("gulp")
var fs = require("fs-extra")
var frontendBuildHandler = require("../frontend-build-handler")

gulp.task("buildHostedFields", async function(done) {
  frontendBuildHandler.build("hosted-fields", fs)
})

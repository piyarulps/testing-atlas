var exec = require("child_process").execSync

var PROJECT_NAME
var PROJECT_VERSIONS_HOME
var PROJECT_PACKAGE_INFO
var PROJECT_NPM_MODULE
var fs

function build(project, _fs) {
  fs = _fs
  PROJECT_NAME = project
  PROJECT_VERSIONS_HOME = "../versions/" + PROJECT_NAME + "/"
  PROJECT_PACKAGE_INFO = require("./" + PROJECT_NAME + "/package.json")
  if (PROJECT_NAME === "hosted-fields") {
    PROJECT_NPM_MODULE = "atlas-psp-hosted";
  } else if (PROJECT_NAME === "checkout") {
    PROJECT_NPM_MODULE = "repo-checkout"
  } else {
    PROJECT_NPM_MODULE = "repo-request"
  }
  var buildMode = PROJECT_PACKAGE_INFO.buildMode
  if (buildMode === "dev") {
    downloadAllVersions()
    var buildMillis = new Date().getTime()
    var version = PROJECT_PACKAGE_INFO.version + "." + buildMillis
    exec("npm run eslint-log")
    exec("npm run package.full --build_millis=" + buildMillis)
    prepareVersionAssets("./", PROJECT_VERSIONS_HOME + "static/" + version + "/")
    fs.removeSync(PROJECT_VERSIONS_HOME + "static/v1/latest/")
    copyAllAssets(PROJECT_VERSIONS_HOME + "static/" + version + "/",
      PROJECT_VERSIONS_HOME + "static/v1/latest/")
  } else if (buildMode === "release") {
    exec("npm run publishToArtifactory")
    downloadAllVersions(PROJECT_PACKAGE_INFO)
  } else if (buildMode === "skip") {
    downloadAllVersions(PROJECT_PACKAGE_INFO)
    console.log("[WARNING] Skip repo.js build and publish is set")
  } else {
    throw "[ERROR] Unsupported buildMode in package.json " + buildMode + " - possible values: dev, release, skip"
  }
}

function downloadAllVersions() {
  var currentVersion = PROJECT_PACKAGE_INFO.version.match(/\d+\.\d+\.\d+/)
  var registry = PROJECT_PACKAGE_INFO.publishConfig.registry
  var excludeVersions = PROJECT_PACKAGE_INFO.excludeVersions
  console.log("Processing versions of project " + PROJECT_NAME.toUpperCase())
  console.log("Registry:..........." + registry)
  console.log("Exclude versions:..." + excludeVersions)
  console.log("Latest version:....." + currentVersion)

  var allVersion = getAllVersionsAsString(registry)

  console.log("All versions:......." + allVersion)

  var semanticVersions = extractUniqueSemanticVersions(allVersion)

  console.log("Semantic versions:.." + semanticVersions)

  removeExcludedVersions(semanticVersions, excludeVersions)

  console.log("Package versions:..." + semanticVersions)
  console.log("--------------------")
  console.log("Processing:.........")
  console.log("--------------------")

  fs.removeSync(PROJECT_VERSIONS_HOME + "static/")
  fs.removeSync(PROJECT_VERSIONS_HOME + currentVersion + "/")
  semanticVersions.forEach(function(version) {
    console.log("Processing version:." + version)
    if (fs.existsSync(PROJECT_VERSIONS_HOME + version + "/")) {
      console.log("Version is already downloaded")
    } else {
      var latestRc = getLatestReleaseCandidate(allVersion, version)
      console.log("Latest RC:.........." + latestRc)
      fetchVersion(version, latestRc, registry)
    }
    console.log("Organize assets:....")
    prepareVersionAssets(PROJECT_VERSIONS_HOME + version + "/node_modules/" + PROJECT_NPM_MODULE + "/", PROJECT_VERSIONS_HOME + "/static/" + version + "/")
    console.log("--------------------")
  })

  console.log("Copy latest:........" + currentVersion)
  copyOptionalAsset("../versions/" + PROJECT_NAME + "/static/" + currentVersion + "/",
    "../versions/" + PROJECT_NAME + "/static/v1/latest/", "")
  console.log("Done:...............")

  function getAllVersionsAsString(registry) {
    return exec("npm view " + PROJECT_NPM_MODULE + " versions --registry " + registry).toString()
  }

  function extractUniqueSemanticVersions(allVersion) {
    return allVersion.match(/\d+\.\d+\.\d+/g).filter(function(value, index, self) { return self.indexOf(value) === index })
  }

  function removeExcludedVersions(semanticVersions, excludeVersions) {
    excludeVersions.forEach(function(element) { semanticVersions.splice(semanticVersions.indexOf(element), 1) })
  }

  function getLatestReleaseCandidate(allVersion, targetVersion) {
    var regex = new RegExp(targetVersion + "-rc(\\d+)", "g")
    var latestRc = -1
    var match
    while ((match = regex.exec(allVersion)) !== null) {
      var currentRc = parseInt(match[1])
      latestRc = currentRc > latestRc ? currentRc : latestRc
    }
    return latestRc
  }

  function fetchVersion(version, rc, registry) {
    exec('npm install --ignore-scripts --prefix "'
      + PROJECT_VERSIONS_HOME + version
      + '" "' + PROJECT_NPM_MODULE + '@' + version + '-rc' + rc
      + '" --registry ' + registry,
      { stdio: [0, 1, 2] })
  }
}

function prepareVersionAssets(srcBase, destBase) {
  switch (PROJECT_NAME) {
    case "hosted-fields":
      copyOptionalAsset(srcBase + "frontend/dist/repo.fields.min.js", destBase, "repo.min.js")
      copyOptionalAsset(srcBase + "frontend/dist/index.html", destBase + "internal/", "index.html")
      copyOptionalAsset(srcBase + "frontend/dist/3ds.html", destBase + "3-d-secure/", "3ds.html")

      copyOptionalAsset(srcBase + "dist/repo.fields.min.js", destBase, "atlas.min.js")
      copyOptionalAsset(srcBase + "dist/atlas.min.js", destBase, "atlas.min.js")
      copyOptionalAsset(srcBase + "dist/index.html", destBase + "internal/", "index.html")
      copyOptionalAsset(srcBase + "dist/3ds.html", destBase + "3-d-secure/", "3ds.html")
      break
    case "checkout":
      copyAllAssets(srcBase + "dist/", destBase)
      copyOptionalAsset(srcBase + "dist/3ds.html", destBase + "3-d-secure/", "3ds.html")
      break
    case "request":
      copyAllAssets(srcBase + "dist/", destBase);
      break;
    default:
      throw "Project name not specified!"
  }
}

function copyOptionalAsset(src, dest, destName) {
  if (fs.existsSync(src)) {
    copyAsset(src, dest, destName)
  }
}

function copyAsset(src, dest, destName) {
  fs.mkdirsSync(dest)
  fs.copySync(src, dest + destName)
}

function copyAllAssets(src, dest, _fs) {
  fs = fs || _fs
  fs.mkdirsSync(dest)
  fs.copySync(src, dest)
}

exports.build = build
exports.copyAllAssets = copyAllAssets

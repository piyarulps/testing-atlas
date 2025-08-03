const express = require('express');
const spawn = require('cross-spawn');
const isWindows = /^win/.test(process.platform);
const npmCommand = isWindows ? "npm.cmd" : "npm";
const nodeCommand = "node";
const processOptions = { stdio: 'inherit' };
const serverArgs = process.argv.map(argv => {
  return `--${argv.split('=')[0]}=${argv.split('=')[1]}`;
});
const app = express();
const PORT = 9999;
let appBuildProcess, sdkBuildProcess, serverProcess;

app.get("/restart/app", function(req, res) {
  startAppBuildProcess();
  res.send({status: 'Initiated'});
});

app.get("/restart/sdk", function(req, res) {
  startSdkBuildProcess();
  res.send({status: 'Initiated'});
});

app.get("/restart/server", function(req, res) {
  startServerProcess();
  res.send({status: 'Initiated'});
});

function startAppBuildProcess() {
  if (appBuildProcess) {
    appBuildProcess.kill();
  }
  appBuildProcess = spawn(
    npmCommand,
    ["run", "package.internal.watch"],
    processOptions
  );
  appBuildProcess.on("close", (code) => {
    console.log(`App build process was shutdown with error code ${code}`);
  });
}

function startSdkBuildProcess() {
  if (sdkBuildProcess) {
    sdkBuildProcess.kill();
  }
  sdkBuildProcess = spawn(
    npmCommand,
    ["run", "package.sdk.watch"],
    processOptions
  );
  sdkBuildProcess.on("close", (code) => {
    console.log(`Sdk build process was shutdown with error code ${code}`);
  });
}

function startServerProcess() {
  if (serverProcess) {
    serverProcess.kill();
  }
  serverProcess = spawn(
    nodeCommand,
    ["express-server.js", ...serverArgs],
    processOptions
  );
  serverProcess.on("close", (code) => {
    console.log(`Server start process was shutdown with error code ${code}`);
  });
}

startAppBuildProcess();
startSdkBuildProcess();
startServerProcess();

app.listen(PORT, () => {
  console.log(`Wrapper parent process started and listening on port ${PORT} for instructions`);
});

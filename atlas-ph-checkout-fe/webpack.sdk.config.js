const htmlWebpackPlugin = require("html-webpack-plugin");
const path = require("path");
const stringReplacePlugin = require("string-replace-webpack-plugin");
const webpack = require("webpack");

module.exports = function (env, argv) {
  const isWatchMode = argv.watch;
  let config = {
    mode: "development",
    entry: {
      checkout: "./sdk/index.ts"
    },
    output: {
      path: path.join(__dirname, "./dist"),
      filename: "atlas.[name].min.js",
      library: ["atlas", "[name]"],
      libraryTarget: "var"
    },
    resolve: {
      extensions: [".webpack.js", ".web.js", ".ts", ".tsx", ".js"]
    },
    bail: !isWatchMode,
    plugins: [new stringReplacePlugin()],
    module: {
      rules: [
        {
          test: /\.ts$/,
          use: [
            {
              loader: "ts-loader",
              options: {
                configFile: path.resolve(__dirname, "tsconfig.app.json")
              }
            }
          ]
        },
        {
          test: /\.pug$/,
          use: "pug-loader"
        },
        {
          test: /meta-info\.ts$/,
          use: stringReplacePlugin.replace({
            replacements: [
              {
                pattern: /\$VERSION\$/gi,
                replacement: function (match, p1, offset, string) {
                  let version = require("./package.json").version;
                  if (
                    !process.env.npm_config_hosted_sdk_release &&
                    process.env.npm_config_build_millis
                  ) {
                    version += "." + process.env.npm_config_build_millis;
                  } else {
                    version = version.replace(/^(\d+.\d+.\d+).+$/, "$1");
                  }
                  return version;
                }
              }
            ]
          })
        }
      ]
    },
    optimization: {
      minimize: env && env.production ? true : false
    }
  };

  return config;
};

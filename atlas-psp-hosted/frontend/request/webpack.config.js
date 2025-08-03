let path = require("path");
let childProcess = require("child_process");
let StringReplacePlugin = require("string-replace-webpack-plugin");
let HtmlWebpackPlugin = require("html-webpack-plugin");
let TerserPlugin = require("terser-webpack-plugin");

module.exports = function (env) {
  let config = {
    mode: env && env.debug ? 'development' : 'production',
    entry: {
      "request": ["./common/polyfills.js", "./sdk/index.ts"],
    },
    output: {
      path: path.join(__dirname, "./dist"),
      filename: "atlas.[name].min.js",
      library: ["atlas", "[name]"],
      libraryTarget: "var"
    },
    resolve: {
      extensions: [".webpack.js", ".web.js", ".ts", ".tsx", ".js"],
      alias: {
        "common": path.join(__dirname, "./common"),
        "sdk": path.join(__dirname, "./sdk"),
      }
    },
    bail: true,
    plugins: [
      new StringReplacePlugin(),
      function () {
        this.plugin("done", function (stats) {
          if (stats.compilation && stats.compilation.errors && stats.compilation.errors.length && process.argv.indexOf("--watch") == -1) {
            process.on("beforeExit", function () {
              process.exit(1);
            });
          }
        });
      }
    ],
    module: {
      rules: [
        {
          test: /\.ts$/,
          use: [
            {
              loader: "babel-loader",
              options: {
                plugins: ["@babel/transform-runtime"],
                presets: ["@babel/preset-env"]
              }
            },
            {
              loader: "ts-loader"
            }
          ]
        },
        {
          test: /\.pug$/,
          use: "pug-loader"
        },
        {
          test: /meta-info\.ts$/,
          use: StringReplacePlugin.replace({
            replacements: [{
              pattern: /\$VERSION\$/ig,
              replacement: function (match, p1, offset, string) {
                var version = require("./package.json").version;
                if (!process.env.npm_config_hosted_sdk_release && process.env.npm_config_build_millis) {
                  version += "." + process.env.npm_config_build_millis;
                } else {
                  version = version.replace(/^(\d+.\d+.\d+).+$/, "$1")
                }
                return version;
              }
            }
            ]
          })
        },
        {
          test: /.*/,
          use: StringReplacePlugin.replace({
            replacements: [{
              pattern: /https\:\/\/(hosted\.|www\.|hosted\.test\.)?atlas\.com\//g,
              replacement: function (match, p1, offset, string) {
                return process.env.npm_config_test_build ? "http://localhost:9876/" : match;
              }
            }
            ]
          })
        }
      ]
    }
  };

  if (config.mode !== "production") {
    config.devtool = 'source-map'
  } else {
    config.plugins.push(
      new TerserPlugin({
        terserOptions: {
          mangle: {
            properties: {
              regex: /^BasicValidation|HostedError$/
            }
          },
          sourceMap: false
        }
      })
    );
  }

  return config;
};

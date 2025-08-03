var path = require("path");
var StringReplacePlugin = require("string-replace-webpack-plugin");
var HtmlWebpackPlugin = require("html-webpack-plugin");
var UglifyJsPlugin = require('uglifyjs-webpack-plugin');

module.exports = function (env) {
  let config = {
    mode: env && env.debug ? 'development' : 'production',
    entry: {
      "checkout": ["./sdk/polyfills.ts", "./sdk/index.ts"],
      "checkout.3ds": ["./sdk/polyfills.ts", "./node_modules/hosted-utils/component-lib/3-d-secure/index.js"]
    },
    output: {
      path: path.join(__dirname, "./dist"),
      filename: "paysafe.[name].min.js",
      library: ["paysafe", "[name]"],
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
      new HtmlWebpackPlugin({
        filename: "3ds.html",
        template: "node_modules/hosted-utils/component-lib/3-d-secure/3ds.pug",
        chunks: ["checkout.3ds"],
        inject: false
      }),
    ],
    module: {
      rules: [
        {
          test: /\.ts$/,
          use: "ts-loader"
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
        }
      ]
    }
  }

  if (config.mode !== "production") {
    config.devtool = 'source-map'
  } else {
    config.plugins.push(new UglifyJsPlugin({
      uglifyOptions: {
        mangle: {
          properties: {
            regex: /^BasicValidation|HostedError$/
          }
        },
        sourceMap: false
      }
    }));
  }

  return config;
}
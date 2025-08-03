var path = require("path");
var StringReplacePlugin = require("string-replace-webpack-plugin");
var HtmlWebpackPlugin = require("html-webpack-plugin");
var TerserPlugin = require("terser-webpack-plugin");

module.exports = function (env) {
  let config = {
    mode: env && env.debug ? "development" : "production",
    entry: {
      "fields": ["./common/polyfills.ts", "./sdk/index.ts"],
      "fields.internal": ["./common/polyfills.ts", "./internal/index.ts"],
      "fields.3ds": ["./common/polyfills.ts", "./node_modules/hosted-utils/component-lib/3-d-secure/index.js"]
    },
    output: {
      path: path.join(__dirname, "./dist"),
      filename: (args) => {
        if (args.chunk.name === "fields") {
            return 'paysafe.min.js';
        }
        return "paysafe.[name].min.js";
      },
      library: ["paysafe", "[name]"],
      libraryTarget: "var"
    },
    // Turn on sourcemaps
    // devtool: "source-map",
    resolve: {
      // Add ".ts" and ".tsx" as a resolvable extension.
      extensions: [".webpack.js", ".web.js", ".ts", ".tsx", ".js"],
      alias: {
        "common": path.join(__dirname, "./common"),
        "sdk": path.join(__dirname, "./sdk"),
        "internal": path.join(__dirname, "./internal"),
      }
    },
    // Report the first error as a hard error instead of tolerating it.
    bail: true,
    // Add minification
    plugins: [
      new HtmlWebpackPlugin({
        template: "internal/index.pug",
        chunks: ["fields.internal"],
        inject: false
      }),
      new HtmlWebpackPlugin({
        filename: "3ds.html",
        template: "node_modules/hosted-utils/component-lib/3-d-secure/3ds.pug",
        chunks: ["fields.3ds"],
        inject: false
      }),
      new StringReplacePlugin()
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
        },
        {
          test: /.*/,
          use: StringReplacePlugin.replace({
            replacements: [{
              pattern: /https\:\/\/(hosted\.|www\.|hosted\.test\.)?paysafe\.com\//g,
              replacement: function (match, p1, offset, string) {
                var result = match;
                var isBamboo = JSON.stringify(process.env.npm_config_argv).indexOf("--bamboo") > -1;
                if (env && env.test_build) {
                  result = "http://localhost:9876/";
                }
                if (isBamboo) {
                  result = "http://bs-local.com:9876/";
                }
                return result;
              }
            }
            ]
          })
        }
      ]
    }
  };

  if (config.mode !== "production") {
    config.devtool = '#source-map'
  } else {
    config.optimization= {
      minimize: true,
      minimizer: [
        new TerserPlugin({
          terserOptions: {
            compress: {
              ecma       : 5,
              warnings   : false,
              // Disabled because of an issue with Uglify breaking seemingly valid code:
              // https://github.com/facebook/create-react-app/issues/2376
              // Pending further investigation:
              // https://github.com/mishoo/UglifyJS2/issues/2011
              comparisons: false
            },
            output: {
              braces: true
            },
            mangle: {
              properties: {
                regex: /^BasicValidation|HostedError$/
              }
            },
            safari10: true,
            sourceMap: false
          },
        }),
      ],
    }
  }

  return config;
}

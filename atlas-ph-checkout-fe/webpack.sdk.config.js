// ✅ Required modules
const path = require("path");
const webpack = require("webpack");

// ✅ Used for replacing version strings in meta-info.ts
const StringReplacePlugin = require("string-replace-webpack-plugin");

// ❌ Removed: Unused HtmlWebpackPlugin
// const HtmlWebpackPlugin = require("html-webpack-plugin"); // removed - not used

module.exports = function (env, argv) {
  const isWatchMode = argv.watch; // ✅ determines if watch mode is enabled
  const isProduction = env && env.production; // ✅ handles production mode

  return {
    mode: isProduction ? "production" : "development", // ✅ clean mode check

    entry: {
      checkout: "./sdk/index.ts" // ✅ Entry point under sdk folder
    },

    output: {
      path: path.resolve(__dirname, "dist"), // ✅ output dir
      filename: "atlas.[name].min.js", // ✅ name pattern
      library: ["atlas", "[name]"], // ✅ attach to global var
      libraryTarget: "var" // ✅ output type
    },

    resolve: {
      extensions: [".ts", ".tsx", ".js", ".webpack.js", ".web.js"] // ✅ resolved extensions
    },

    bail: !isWatchMode, // ✅ build stops on first error if not in watch mode

    plugins: [
      new StringReplacePlugin() // ✅ used to replace version in meta-info.ts
    ],

    module: {
      rules: [
        {
          test: /\.ts$/, // ✅ handles TypeScript
          use: [
            {
              loader: "ts-loader",
              options: {
                configFile: path.resolve(__dirname, "sdk", "tsconfig.json") // ✅ updated tsconfig path
              }
            }
          ],
          exclude: /node_modules/ // ✅ skip node_modules
        },
        {
          test: /\.pug$/, // ✅ handles pug templates
          use: "pug-loader"
        },
        {
          test: /meta-info\.ts$/, // ✅ special version replacement logic
          use: StringReplacePlugin.replace({
            replacements: [
              {
                pattern: /\$VERSION\$/gi,
                replacement: function () {
                  let version = require("./package.json").version; // ✅ read version

                  if (
                    !process.env.npm_config_hosted_sdk_release &&
                    process.env.npm_config_build_millis
                  ) {
                    version += "." + process.env.npm_config_build_millis; // ✅ append build millis if present
                  } else {
                    version = version.replace(/^(\d+\.\d+\.\d+).+$/, "$1"); // ✅ strip suffix for hosted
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
      minimize: isProduction // ✅ minimize only in production
    }
  };
};

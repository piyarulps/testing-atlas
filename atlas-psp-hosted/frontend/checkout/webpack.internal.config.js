const path = require("path");
const ProgressPlugin = require("webpack/lib/ProgressPlugin");
const { NoEmitOnErrorsPlugin } = require("webpack");
const CopyWebpackPlugin = require("copy-webpack-plugin");
const { BaseHrefWebpackPlugin } = require("base-href-webpack-plugin");
const entryPoints = ["scripts", "main"];
const webpack = require("webpack");
const merge = require("webpack-merge");
const parts = require("./webpack.parts");

const commonConfig = merge([
  parts.loadImages(),
  {
    resolve: {
      extensions: [".ts", ".js"],
      modules: ["./node_modules"],
      alias: {
        "common": path.join(__dirname, "./common"),
        "internal": path.join(__dirname, "./internal")
      }
    },
    resolveLoader: {
      modules: ["./node_modules"]
    },
    entry: {
      main: ["./internal/src/polyfills.ts", "./internal/src/main.ts", "./internal/src/styles/styles.scss"]
    },
    output: {
      path: path.join(__dirname, "internal/dist"),
      filename: "[name].bundle.js",
      chunkFilename: "[name].chunk.js"
    },
    module: {
      rules: [
        {
          test: /\.json$/,
          use: "json-loader"
        },
        {
          test: /\.html$/,
          use: "raw-loader",
          exclude: [path.join(__dirname, "internal/src/index.ejs")]
        },
        {
          exclude: [path.join(__dirname, "internal/src/styles/styles.scss")],
          test: /\.scss$|\.sass$/,
          use: [
            {
              loader: "exports-loader?module.exports.toString()"
            },
            {
              loader: "css-loader",
              options: {
                sourceMap: false,
                importLoaders: 1
              },
            },
            {
              loader: "postcss-loader",
              options: {
                plugins: [
                  require("autoprefixer")
                ]
              }
            },
            {
              loader: "sass-loader"
            }
          ]
        }
      ]
    },
    plugins: [
      new NoEmitOnErrorsPlugin(),
      new CopyWebpackPlugin([{
        from: "internal/src/assets/images/paysafe-logo.svg",
        to: "assets/images",
        toType: "dir",
        force: true
      },
      {
        from: "internal/src/assets/scripts",
        to: "assets/scripts",
        toType: "dir",
        force: true
      }],
      { copyUnmodified: true }
      ),
      new ProgressPlugin(),
      new BaseHrefWebpackPlugin({})
    ],
    node: {
      fs: "empty",
      global: true,
      crypto: "empty",
      tls: "empty",
      net: "empty",
      process: true,
      module: false,
      clearImmediate: false,
      setImmediate: false
    }
  },
  parts.loadHtml("internal/src/app/apm/apm.ejs", "apm.html", { excludeChunks: ["main"] }),
  parts.loadHtml("internal/src/app/apm/progress.ejs", "progress.html", { excludeChunks: ["main"] }),
  parts.loadHtml("internal/src/index.ejs", "index.html", {
    favicon: false,
    title: "PaysafeCheckout",
    xhtml: true,
    chunksSortMode: function sort(left, right) {
      let leftIndex = entryPoints.indexOf(left.names[0]);
      let rightindex = entryPoints.indexOf(right.names[0]);
      if (leftIndex > rightindex) {
        return 1;
      }
      else if (leftIndex < rightindex) {
        return -1;
      }
      else {
        return 0;
      }
    }
   }),
]);

const productionConfig = merge([
  parts.extractSCSS({include: [path.join(__dirname, "internal/src/styles/styles.scss")]}),
  parts.aotPlugin(),
  parts.uglifyJsPlugin(),
  {
    module: {
      rules: [
        {
          test: /\.ts$/,
          exclude: /\.spec.ts$/,
          use: ["@ngtools/webpack"]
        }]
    }
  }
]);

const developmentConfig = merge([
  parts.loadSCSS({include: [path.join(__dirname, "internal/src/styles/styles.scss")]}),
  {
    devtool: "source-map",
    entry: {
      scripts: ["script-loader!./../common/credit-cards.js"]
    },
    module: {
      rules: [
        { test: /\.ts$/, use: ["awesome-typescript-loader", "angular2-template-loader"] }
      ]
    },
    plugins: [
      new webpack.ContextReplacementPlugin(
        /angular(\\|\/)core/, path.join(__dirname, "/internal/src"),{ }
      )
    ]
  }
]);

module.exports = mode => {
  if (mode === "production") {
    return merge(commonConfig, productionConfig, { mode });
  }

  mode = "development";
  return merge(commonConfig, developmentConfig, { mode });
};
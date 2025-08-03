const { angularWebpackPlugin } = require("@ngtools/webpack");
const htmlWebpackPlugin = require("html-webpack-plugin");
const miniCssExtractPlugin = require("mini-css-extract-plugin");
const path = require("path");
const terserPlugin = require("terser-webpack-plugin");
const tsconfigPathsPlugin = require("tsconfig-paths-webpack-plugin");
const webpack = require("webpack");
const { noEmitOnErrorsPlugin } = require("webpack");

const entryPoints = ["scripts", "main"];

module.exports = function (env) {
  console.log("Environment:", env);
  let config = {
    // mode: env && env.debug ? "development" : "production",
    mode: "development",
    devtool: "source-map",
    resolve: {
      extensions: [".ts", ".js", ".mjs", ".ejs"],
      modules: ["./node_modules"],
      plugins: [new tsconfigPathsPlugin()]
    },
    entry: {
      main: [
        "./internal/src/polyfills.ts",
        "./internal/src/main.ts",
        "./internal/src/styles/styles.scss"
      ]
    },
    output: {
      path: path.resolve(__dirname, "internal/dist"),
      filename: "[name].[fullhash].bundle.js",
      chunkFilename: "[id].[fullhash].chunk.js"
    },
    module: {
      rules: [
        {
          test: /\.html$/,
          loader: "html-loader"
        },
        {
          test: /\.(svg|jpg|png|gif|otf|ttf|woff|woff2|cur|ani)$/,
          loader: "url-loader",
          options: {
            name: "[name].[hash:20].[ext]",
            limit: 10000
          }
        },
        {
          exclude: [path.join(__dirname, "internal/src/styles/styles.scss")],
          test: /\.scss$|\.sass$/,
          use: [
            {
              loader: "to-string-loader"
            },
            {
              loader: "css-loader",
              options: {
                sourceMap: false,
                importLoaders: 1
              }
            },
            {
              loader: "postcss-loader"
            },
            {
              loader: "sass-loader"
            }
          ]
        },
        {
          test: /\.(scss|sass)$/,
          use: [
            MiniCssExtractPlugin.loader,
            {
              loader: "css-loader",
              options: {
                sourceMap: false,
                importLoaders: 1
              }
            },
            "postcss-loader",
            "sass-loader"
          ],
          include: [path.join(__dirname, "internal/src/styles/styles.scss")]
        },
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
          test: /\.ts$/,
          loader: "@ngtools/webpack"
        }
      ]
    },
    plugins: [
      new noEmitOnErrorsPlugin(),
      new webpack.ProgressPlugin(),
      new htmlWebpackPlugin({
        template: "./internal/src/index.ejs",
        filename: "./index.html",
        intect: true,
        chunksSortMode: function sort(left, right) {
          const leftIndex = left.names
            ? entryPoints.indexOf(left.names[0])
            : -1;
          const rightIndex = right.names
            ? entryPoints.indexOf(right.names[0])
            : -1;

          // Handle cases where names are not defined
          if (leftIndex === -1 || rightIndex === -1) {
            return leftIndex === -1 ? 1 : -1;
          }

          return leftIndex - rightIndex;
        },
        // Pass any necessary options here
        minify:
          env && env.debug
            ? false
            : {
              collapseWhitespace: true,
              removeComments: true,
              removeRedundantAttributes: true,
              useShortDoctype: true
            }
      }),
      new MiniCssExtractPlugin({
        filename: "[name].bundle.css",
        ignoreOrder: false
      }),
      new angularWebpackPlugin({
        tsConfigPath: path.join(__dirname, "internal/src/tsconfig.app.json"),
        entryModule: path.join(
          __dirname,
          "internal/src/app/app.module#AppModule"
        ),
        sourceMap: true
      })
    ],
    optimization: {
      minimize: !(env && env.debug === "true"),
      minimizer: [
        new TerserPlugin({
          terserOptions: {
            output: {
              comments: false
            },
            compress: {
              warnings: false
            }
          }
        })
      ]
    },
    node: {
      global: true,
      __filename: "mock",
      __dirname: "mock"
    },
    stats: {
      errorDetails: true // Enable detailed error information
    }
  };

  if (env && env.debug === "true") {
    config.entry.scripts = [
      "script-loader!../atlas-psp-hosted/frontend/common/credit-cards.js"
    ];
    config.plugins.push(
      new webpack.ContextReplacementPlugin(
        /angular(\\|\/)core/,
        path.join(__dirname, "/internal/src"),
        {}
      )
    );
  }

  return config;
};

const MiniCssExtractPlugin = require("mini-css-extract-plugin");
const OptimizeCSSAssetsPlugin = require("optimize-css-assets-webpack-plugin")
const UglifyJsPlugin = require("uglifyjs-webpack-plugin");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const AotPlugin = require("@ngtools/webpack").AngularCompilerPlugin;

exports.extractSCSS = ({ include, exclude, use = [] })  => {
  return {
    optimization: {
      minimizer: [new OptimizeCSSAssetsPlugin({})],
    },
    module: {
      rules: [
        {
          test: /\.scss$|\.sass$/,
          include,
          exclude,
          use: [
            {
              loader: MiniCssExtractPlugin.loader
            },
            {
              loader: "css-loader",
              options: {
                sourceMap: false,
                importLoaders: 1
              }
            },
            {
              loader: "postcss-loader",
              options: {
                plugins: [require("autoprefixer")]
              }
            },
            {
              loader: "sass-loader"
            }
          ].concat(use),
        },
      ],
    },
    plugins: [new MiniCssExtractPlugin({
      filename: "[name].css",
    })],
  }
};

exports.loadSCSS = ({ include, exclude })  => {
 return {
   module: {
     rules: [
      {
        include,
        exclude,
        test: /\.scss$|\.sass$/,
        use: ["style-loader", "css-loader", "sass-loader"]
      }
     ],
   }
 }
};

exports.loadImages = ()  => {
  return {
    module: {
      rules: [{
        test: /\.(svg|jpg|png|gif|otf|ttf|woff|woff2|cur|ani)$/,
        use: [{
          loader: "url-loader",
          options: {
            name: "[name].[hash:20].[ext]",
            limit: 15000
          }
        }]
      }],
    }
  }
}

exports.aotPlugin = ()  => {
  return {
    plugins: [new AotPlugin({
      mainPath: "main.ts",
      hostReplacementPaths: {
        "environments/environment.ts": "environments/environment.ts"
      },
      exclude: [],
      tsConfigPath: "internal/src/tsconfig.app.json"
    })]
  }
}

exports.uglifyJsPlugin = ()  => {
  return {
    plugins: [new UglifyJsPlugin({
      uglifyOptions: {
        compress: true,
        mangle: true,
        ie8: false,
        warnings: false,
        output: {
          comments: false
        },
        sourceMap: false
      }
    })]
  }
}

exports.loadHtml = (template, filename, options)  => {
  return {
    plugins: [
      new HtmlWebpackPlugin({
        template: template,
        filename: filename,
        ...options,
        minify: {
          collapseWhitespace: true,
          minifyCSS: true,
          minifyJS: true,
          removeComments: true
        }
      })
    ]
  }
 };

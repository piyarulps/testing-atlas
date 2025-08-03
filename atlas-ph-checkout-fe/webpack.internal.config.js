const { AngularWebpackPlugin } = require('@ngtools/webpack');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const path = require('path');
const TerserPlugin = require('terser-webpack-plugin');
const TsconfigPathsPlugin = require('tsconfig-paths-webpack-plugin');
const webpack = require('webpack');
const { existsSync } = require('fs');

module.exports = (env = { debug: false }) => {
  const isDebug = Boolean(env.debug);
  const projectRoot = __dirname;
  const srcPath = path.join(projectRoot, 'internal/src');
  const distPath = path.join(projectRoot, 'internal/dist');

  // Validate critical paths with better error messages
  const requiredPaths = {
    template: path.join(srcPath, 'index.ejs'),
    entry: path.join(srcPath, 'main.ts'),
    styles: path.join(srcPath, 'styles/styles.scss'),
    tsConfig: path.join(srcPath, 'tsconfig.app.json')
  };

  Object.entries(requiredPaths).forEach(([key, filePath]) => {
    if (!existsSync(filePath)) {
      throw new Error(`Missing required ${key} file at: ${filePath}`);
    }
  });

  // Base configuration
  const config = {
    mode: isDebug ? 'development' : 'production',
    devtool: isDebug ? 'eval-cheap-module-source-map' : 'source-map',
    stats: {
      errorDetails: true,
      children: true,
      assets: true,
      modules: false
    },
    infrastructureLogging: {
      level: 'verbose'
    },
    resolve: {
      extensions: ['.ts', '.js', '.mjs'],
      plugins: [
        new TsconfigPathsPlugin({
          configFile: requiredPaths.tsConfig,
          logLevel: 'INFO',
          extensions: ['.ts', '.js']
        })
      ],
      symlinks: false
    },
    entry: {
      main: [
        path.join(srcPath, 'polyfills.ts'),
        requiredPaths.entry,
        requiredPaths.styles
      ],
      ...(isDebug && {
        scripts: [
          `${require.resolve('script-loader')}!../atlas-psp-hosted/frontend/common/credit-cards.js`
        ]
      })
    },
    output: {
      path: distPath,
      filename: isDebug ? '[name].bundle.js' : '[name].[contenthash].bundle.js',
      chunkFilename: isDebug ? '[id].chunk.js' : '[id].[contenthash].chunk.js',
      publicPath: '/',
      clean: true,
      assetModuleFilename: 'assets/[hash][ext][query]'
    },
    module: {
      rules: [
        {
          test: /\.html$/,
          use: [{
            loader: 'html-loader',
            options: {
              minimize: !isDebug,
              sources: false
            }
          }]
        },
        {
          test: /\.(svg|jpg|png|gif|otf|ttf|woff|woff2|cur|ani)$/i,
          type: 'asset/resource',
          generator: {
            filename: 'assets/[path][name][ext]'
          }
        },
        {
          test: /\.component\.(scss|sass)$/,
          use: [
            'to-string-loader',
            {
              loader: 'css-loader',
              options: {
                esModule: false,
                sourceMap: isDebug
              }
            },
            {
              loader: 'sass-loader',
              options: {
                sourceMap: isDebug,
                sassOptions: {
                  outputStyle: isDebug ? 'expanded' : 'compressed'
                }
              }
            }
          ],
          exclude: [requiredPaths.styles]
        },
        {
          test: /\.(scss|sass)$/,
          use: [
            MiniCssExtractPlugin.loader,
            {
              loader: 'css-loader',
              options: {
                sourceMap: isDebug,
                importLoaders: 1
              }
            },
            'postcss-loader',
            {
              loader: 'sass-loader',
              options: {
                sourceMap: isDebug
              }
            }
          ],
          include: [requiredPaths.styles]
        },
        {
          test: /\.ts$/,
          use: [
            {
              loader: '@ngtools/webpack',
              options: {
                directTemplateLoading: false,
                jitMode: isDebug
              }
            }
          ],
          exclude: /node_modules/
        }
      ]
    },
    plugins: [
      new webpack.ProgressPlugin(),
      new HtmlWebpackPlugin({
        template: requiredPaths.template,
        filename: 'index.html',
        inject: 'body',
        chunksSortMode: 'auto',
        minify: !isDebug && {
          collapseWhitespace: true,
          removeComments: true,
          removeRedundantAttributes: true,
          useShortDoctype: true,
          minifyCSS: true,
          minifyJS: true
        },
        showErrors: true,
        cache: true
      }),
      new MiniCssExtractPlugin({
        filename: isDebug ? '[name].css' : '[name].[contenthash].css',
        chunkFilename: isDebug ? '[id].css' : '[id].[contenthash].css',
        ignoreOrder: true
      }),
      new AngularWebpackPlugin({
        tsConfigPath: requiredPaths.tsConfig,
        entryModule: path.join(srcPath, 'app/app.module#AppModule'),
        sourceMap: isDebug,
        jitMode: isDebug
      }),
      new webpack.DefinePlugin({
        'process.env': JSON.stringify({
          NODE_ENV: isDebug ? 'development' : 'production',
          DEBUG: isDebug
        })
      }),
      new webpack.ProvidePlugin({
        process: 'process/browser'
      })
    ],
    optimization: {
      minimize: !isDebug,
      minimizer: [
        new TerserPlugin({
          parallel: true,
          extractComments: false,
          terserOptions: {
            compress: {
              warnings: false,
              drop_console: !isDebug,
              pure_funcs: isDebug ? [] : ['console.log']
            },
            mangle: !isDebug,
            output: {
              comments: false,
              beautify: isDebug
            },
            sourceMap: isDebug
          }
        })
      ],
      splitChunks: {
        chunks: 'all',
        minSize: 30000,
        maxSize: 244000,
        cacheGroups: {
          defaultVendors: {
            test: /[\\/]node_modules[\\/]/,
            priority: -10,
            reuseExistingChunk: true,
            name: 'vendors'
          },
          default: {
            minChunks: 2,
            priority: -20,
            reuseExistingChunk: true
          }
        }
      },
      runtimeChunk: {
        name: 'runtime'
      }
    },
    performance: {
      hints: isDebug ? false : 'warning',
      maxAssetSize: 512000,
      maxEntrypointSize: 512000,
      assetFilter: (assetFilename) => {
        return !/\.(map|svg|jpg|png)$/.test(assetFilename);
      }
    },
    cache: {
      type: 'filesystem',
      buildDependencies: {
        config: [__filename]
      }
    }
  };

  if (isDebug) {
    config.plugins.push(
      new webpack.ContextReplacementPlugin(
        /angular(\\|\/)core(\\|\/)/,
        srcPath,
        {}
      )
    );
  }

  return config;
};
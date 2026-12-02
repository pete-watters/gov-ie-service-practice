import path from 'node:path';
import HtmlWebpackPlugin from 'html-webpack-plugin';
import MiniCssExtractPlugin from 'mini-css-extract-plugin';

export default (_env, argv) => {
  const production = argv.mode === 'production';
  return {
    entry: './src/main.tsx',
    output: {
      path: path.resolve(import.meta.dirname, 'dist'),
      filename: production ? '[name].[contenthash].js' : '[name].js',
      clean: true,
    },
    resolve: { extensions: ['.tsx', '.ts', '.js'] },
    devtool: production ? 'source-map' : 'eval-cheap-module-source-map',
    module: {
      rules: [
        {
          test: /\.[jt]sx?$/,
          exclude: /node_modules/,
          loader: 'babel-loader',
          // Without this, Babel 8 falls back to "development" and emits jsxDEV calls,
          // which React's production runtime does not provide.
          options: { envName: production ? 'production' : 'development' },
        },
        {
          test: /\.css$/,
          use: [production ? MiniCssExtractPlugin.loader : 'style-loader', 'css-loader'],
        },
        { test: /\.(woff2?|ttf|eot|svg|png)$/, type: 'asset/resource' },
      ],
    },
    plugins: [
      new HtmlWebpackPlugin({ template: './index.html' }),
      ...(production ? [new MiniCssExtractPlugin({ filename: '[name].[contenthash].css' })] : []),
    ],
    performance: { hints: false },
    devServer: {
      port: 5180,
      historyApiFallback: true,
      proxy: [
        { context: ['/api/applications'], target: 'http://localhost:8091', pathRewrite: { '^/api': '' } },
        { context: ['/api/schools'], target: 'http://localhost:8092', pathRewrite: { '^/api': '' } },
      ],
    },
  };
};

const path = require("path");
const webpack = require("webpack");
const CopyWebpackPlugin = require("copy-webpack-plugin");
const { version } = require("./package.json");

const withVersion = (content) => content.toString().replaceAll("__VERSION__", version);

// The page compares version.json with the version it was built as.
class VersionFile {
  apply(compiler) {
    compiler.hooks.thisCompilation.tap("VersionFile", (compilation) => {
      compilation.hooks.processAssets.tap("VersionFile", () => {
        compilation.emitAsset("version.json", new webpack.sources.RawSource(JSON.stringify({ version })));
      });
    });
  }
}

module.exports = {
  mode: "production", // Ensures minified output
  entry: "./src/main.js", // Entry point for your app
  output: {
    path: path.resolve(__dirname, "dist"),
    filename: "main.min.js", // Bundled and minified output
  },
  module: {
    rules: [
      {
        test: /\.js$/,
        exclude: /node_modules/,
        use: {
          loader: "babel-loader",
          options: {
            presets: ["@babel/preset-env"],
          },
        },
      },
    ],
  },
  plugins: [
    new webpack.DefinePlugin({ VERSION: JSON.stringify(version) }),
    new VersionFile(),
    new CopyWebpackPlugin({
      patterns: [
        { from: "index.html", to: "index.html", transform: withVersion },
        { from: "manifest.json", to: "manifest.json" },
        { from: "icons", to: "icons" },
        { from: "styles.css", to: "styles.css" },
        { from: "service-worker.js", to: "service-worker.js", transform: withVersion },
      ],
    }),
  ],
  devtool: "source-map", // Optional: Generate source maps for debugging
};

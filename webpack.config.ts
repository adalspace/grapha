import path from "node:path";
import { fileURLToPath } from "node:url";
import webpack from "webpack"

import "webpack-dev-server"

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const config: webpack.Configuration = {
  entry: "./src/index.html",
  mode: "production",
  experiments: {
    html: true,
    css: true,
  },
  module: {
    rules: [
      {
        test: /\.tsx?$/,
        use: "ts-loader",
        exclude: /node_modules/,
      }
    ]
  },
  devServer: {
    static: {
      directory: path.join(__dirname, "dist"),
    },
    compress: true,
    client: {
      overlay: true,
    },
    hot: true,
    port: 8080,
  },
  resolve: {
    extensions: [".tsx", ".ts", ".js"],
  },
  output: {
    path: path.resolve(__dirname, "dist"),
    filename: "[name].[contenthash].js",
    htmlFilename: "index.html",
    clean: true,
  },
}

export default config

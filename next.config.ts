import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    loader: "custom",
    loaderFile: "./lib/tmdb/image.ts",
    // Mirrors TMDB's own widths, so srcset has few duplicate files.
    imageSizes: [92, 154, 185, 300, 342, 500],
    deviceSizes: [780, 1280],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

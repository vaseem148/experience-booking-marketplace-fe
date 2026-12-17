import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const API_URL = (process.env.API_URL ?? "http://localhost:4001").replace(/\/$/, "");

const nextConfig: NextConfig = {
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "http", hostname: "localhost", port: "4001", pathname: "/api/uploads/**" },
    ],
  },
  // Same-origin proxy: the browser only ever talks to the web app, so the httpOnly refresh
  // cookie set by the API stays first-party on Vercel.
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${API_URL}/api/:path*` }];
  },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default createNextIntlPlugin("./src/i18n/request.ts")(nextConfig);

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  allowedDevOrigins: [
    "127.0.0.1",
    "localhost",
    "127.0.0.1:3000",
    "localhost:3000",
    "*.trycloudflare.com",
  ],

  // Sambungan ke backend LPPM: browser hanya melihat origin localhost:3000,
  // sehingga cookie httpOnly lppm_token tidak terganang masalah CORS.
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${process.env.BACKEND_URL || "http://localhost:3100"}/api/:path*`,
      },
    ];
  },
  // cacheComponents/dynamic-PPR dimatikan: shell Suspense di layout dashboard
  // membuat client React tidak mengambil alih subtree (effects tidak jalan).
  cacheComponents: false,
  partialPrefetching: false,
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

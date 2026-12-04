import type { NextConfig } from "next";

const origemDaApi = process.env.API_ORIGIN || "http://127.0.0.1:8001";

const nextConfig: NextConfig = {
  output: "standalone",
  skipTrailingSlashRedirect: true,
  agentRules: false,
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${origemDaApi}/api/:path*/`,
      },
    ];
  },
};

export default nextConfig;

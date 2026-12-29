import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  async rewrites() {
    const apiBase =
      process.env.NODE_ENV === "development"
        ? "http://localhost:5000/api/v1"
        : "https://careerforge-api-e5yw.onrender.com/api/v1";

    return [
      {
        source: "/api/v1/:path*",
        destination: `${apiBase}/:path*`,
      },
    ];
  },
};

export default nextConfig;
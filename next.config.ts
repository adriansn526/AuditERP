import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'standalone',
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  // default page extensions
  experimental: {
    workerThreads: false,
    cpus: 1,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'api.cberp.eu',
        pathname: '/files/**',
      },
      {
        protocol: 'https',
        hostname: 'cberp.eu',
        pathname: '/**',
      },
    ],
    minimumCacheTTL: 86400,
  },
  compress: true,
  poweredByHeader: false,
  // Performance optimizations
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },
};

export default nextConfig;

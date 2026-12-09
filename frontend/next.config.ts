import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    remotePatterns: [{ protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" }],
  },
  async redirects() {
    return [
      { source: "/register", destination: "/signup", permanent: true },
      { source: "/how-it-works", destination: "/#how", permanent: true },
      { source: "/dashboard", destination: "/login", permanent: false },
    ];
  },
};

export default nextConfig;

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    // Cap Smack is a plain HTML game kept in public/cap-smack.
    return [{ source: "/games/cap-smack", destination: "/cap-smack/index.html" }];
  },
};

export default nextConfig;

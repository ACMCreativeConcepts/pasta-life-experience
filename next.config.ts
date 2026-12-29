import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    // Cap Smack moved to Life Behind Bars. Keep old links and shares working.
    const destination = "https://www.lifebehindbars.com/games/cap-smack";
    return [
      { source: "/games/cap-smack", destination, permanent: true },
      { source: "/cap-smack/:path*", destination, permanent: true },
    ];
  },
};

export default nextConfig;

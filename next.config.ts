import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    // These two games are plain HTML pages kept in public/. See the README in each folder.
    return [
      { source: "/games/pasta-bowl", destination: "/pasta-bowl/index.html" },
      { source: "/games/meatball-bash", destination: "/meatball-bash/index.html" },
    ];
  },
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

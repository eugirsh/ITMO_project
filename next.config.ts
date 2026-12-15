import type { NextConfig } from "next";
const config: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  distDir: process.env.PLAYWRIGHT_SCENARIOS === "1" ? ".next/playwright" : ".next",
};
export default config;

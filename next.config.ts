import type { NextConfig } from "next";

const config: NextConfig = {
  // Pin the root so a stray lockfile or node_modules in a parent folder is ignored.
  turbopack: { root: process.cwd() },
};
export default config;

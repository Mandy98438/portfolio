import type { NextConfig } from "next";

const config: NextConfig = {
  // Every page is static, so the build is plain files in out/ that any host can serve.
  output: "export",
  // Pin the root so a stray lockfile or node_modules in a parent folder is ignored.
  turbopack: { root: process.cwd() },
};
export default config;

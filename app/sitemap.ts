import type { MetadataRoute } from "next";
import { getProjects, getSimulations, getSite } from "@/lib/content";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "",
    "/projects",
    "/about",
    ...getProjects().map((p) => `/projects/${p.slug}`),
    ...getSimulations().map((s) => `/simulations/${s.slug}`),
  ];
  return paths.map((path) => ({ url: getSite().url + path }));
}

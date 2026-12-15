import type { MetadataRoute } from "next";
import { getNotes, getProjects, getSimulations, getSite } from "@/lib/content";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "",
    "/projects",
    "/about",
    ...getProjects().map((p) => `/projects/${p.slug}`),
    ...getSimulations().map((s) => `/simulations/${s.slug}`),
    ...getNotes().map((n) => `/notes/${n.slug}`),
  ];
  return paths.map((path) => ({ url: getSite().url + path }));
}

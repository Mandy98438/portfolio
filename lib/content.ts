import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import type { Cluster, LibraryItem, Note, Photo, Project, Quote, SimPart, Simulation, Site, SkillRow, Status } from "./types";
import { CLUSTERS } from "./types";

const root = path.join(process.cwd(), "content");
const STATUSES: Status[] = ["active", "shipped", "draft", "archived"];

function readMdx(dir: string) {
  const full = path.join(root, dir);
  return fs
    .readdirSync(full)
    .filter((f) => f.endsWith(".mdx"))
    .map((file) => {
      const { data, content } = matter(fs.readFileSync(path.join(full, file), "utf8"));
      return { slug: file.replace(/\.mdx$/, ""), file: `content/${dir}/${file}`, data, body: content.trim() };
    });
}

const readJson = <T>(file: string): T => JSON.parse(fs.readFileSync(path.join(root, file), "utf8")) as T;

/** YAML turns bare dates into Date objects; keep them as YYYY-MM-DD strings. */
const isoDate = (v: unknown) => (v instanceof Date ? v.toISOString().slice(0, 10) : v ? String(v) : undefined);

function need(data: Record<string, unknown>, keys: string[], file: string) {
  for (const k of keys) if (!data[k]) throw new Error(`${file}: missing "${k}" in frontmatter`);
}

/** Every image in public/<dir>/<slug>/ in name order. The file name becomes the caption: "02-top-view.jpg" is "top view". */
function photosIn(dir: string, slug: string, title: string): Photo[] {
  const full = path.join(process.cwd(), "public", dir, slug);
  if (!fs.existsSync(full)) return [];
  return fs
    .readdirSync(full)
    .filter((f) => /\.(png|jpe?g|webp|gif|svg|avif)$/i.test(f))
    .sort()
    .map((f) => {
      const caption = f.replace(/\.\w+$/, "").replace(/^\d+[-_ ]*/, "").replace(/[-_]+/g, " ");
      return { src: `/${dir}/${slug}/${encodeURIComponent(f)}`, alt: caption ? `${title}: ${caption}` : title, caption: caption || undefined };
    });
}

export function getProjects(): Project[] {
  return readMdx("projects")
    .map(({ slug, file, data, body }) => {
      need(data, ["designator", "title", "oneLiner", "cluster", "status"], file);
      const clusters = [data.cluster, ...(data.alsoIn ?? [])] as Cluster[];
      for (const c of clusters) if (!CLUSTERS.some((k) => k.id === c)) throw new Error(`${file}: unknown cluster "${c}"`);
      if (!STATUSES.includes(data.status)) throw new Error(`${file}: unknown status "${data.status}"`);
      const ids = new Set((data.diagram?.nodes ?? []).map((n: { id: string }) => n.id));
      for (const [a, b] of data.diagram?.links ?? [])
        if (!ids.has(a) || !ids.has(b)) throw new Error(`${file}: diagram link ${a} -> ${b} names a missing node`);
      return {
        ...data,
        slug,
        body,
        showcase: data.showcase !== false,
        gallery: [...(data.gallery ?? []), ...photosIn("projects", slug, data.title)],
        stack: data.stack ?? [],
        alsoIn: data.alsoIn ?? [],
        date: isoDate(data.date),
        revisions: (data.revisions ?? []).map((r: { date: unknown; note: string }) => ({ ...r, date: isoDate(r.date) })),
      } as unknown as Project;
    })
    .sort(
      (a, b) =>
        STATUSES.indexOf(a.status) - STATUSES.indexOf(b.status) ||
        (b.date ?? "").localeCompare(a.date ?? "") ||
        a.title.localeCompare(b.title),
    );
}

export function getSimulations(): Simulation[] {
  return readMdx("simulations").map(({ slug, file, data, body }) => {
    need(data, ["designator", "title", "summary", "status"], file);
    if (!STATUSES.includes(data.status)) throw new Error(`${file}: unknown status "${data.status}"`);
    return { ...data, slug, body, parts: data.parts ?? [], gallery: [...(data.gallery ?? []), ...photosIn("simulations", slug, data.title).filter((g) => !(data.parts ?? []).some((p: SimPart) => p.image === g.src))] } as unknown as Simulation;
  }).sort((a, b) => a.designator.localeCompare(b.designator, undefined, { numeric: true }));
}

export function getNotes(): Note[] {
  return readMdx("notes")
    .map(({ slug, file, data, body }) => {
      need(data, ["code", "title", "date", "summary"], file);
      return { ...data, slug, body, tags: data.tags ?? [], date: isoDate(data.date) } as unknown as Note;
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

export const getSite = () => readJson<Site>("site.json");
export const getSkills = () => readJson<SkillRow[]>("skills.json");
export const getLibrary = () => readJson<LibraryItem[]>("library.json");
export const getQuotes = () => readJson<Quote[]>("quotes.json");
export const getAbout = () => fs.readFileSync(path.join(root, "about.mdx"), "utf8");

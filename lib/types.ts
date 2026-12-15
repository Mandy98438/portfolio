export const CLUSTERS = [
  { id: "embedded-ai", label: "Embedded + AI" },
  { id: "robotics", label: "Robotics" },
  { id: "power", label: "Power" },
  { id: "software", label: "Software" },
  { id: "simulation", label: "Simulation" },
] as const;

export type Cluster = (typeof CLUSTERS)[number]["id"];
export type Status = "active" | "shipped" | "draft" | "archived";

export type Diagram = {
  nodes: { id: string; label: string; sub?: string; col: number; row: number; main?: boolean }[];
  links: [string, string][];
};

export type Photo = { src: string; alt: string; caption?: string };

export type Project = {
  slug: string;
  designator: string;
  title: string;
  /** Used in the "currently building" chip on the home page, where space is tight. */
  shortTitle?: string;
  oneLiner: string;
  cluster: Cluster;
  alsoIn: Cluster[];
  status: Status;
  /** False keeps it off the map and lists it under "Course work" instead. */
  showcase: boolean;
  /** Short message shown at the top of the page, such as "work in progress". */
  notice?: string;
  /** Name from components/Icon.tsx; the cluster's icon is used when blank. */
  icon?: string;
  stack: string[];
  date?: string;
  repo?: string;
  demo?: string;
  video?: string;
  features?: string[];
  diagram?: Diagram;
  pinout?: { name: string; function: string }[];
  ratings?: { parameter: string; value: string }[];
  gallery: Photo[];
  revisions?: { date: string; note: string }[];
  /** MDX body: the "Results and tradeoffs" section. */
  body: string;
};

/** One clickable part of a simulation and the result it shows: a view of the live model, a recording or a picture. */
export type SimPart = { name: string; text: string; view?: string; video?: string; image?: string };

export type Simulation = {
  slug: string;
  designator: string;
  title: string;
  summary: string;
  status: Status;
  tool?: string;
  icon?: string;
  /** Name of a model in components/SimulationExplorer.tsx that runs in the page. */
  live?: string;
  parts: SimPart[];
  /** Link to the original model files. */
  files?: string;
  gallery: Photo[];
  body: string;
};

export type Note = { slug: string; code: string; title: string; date: string; summary: string; tags: string[]; body: string };
/** `logo` is a name from lib/logos.ts and `icon` one from components/Icon.tsx. `color` tints the symbol, or fills the chip in a "fields" row. */
export type Skill = { name: string; logo?: string; icon?: string; color?: string };
export type SkillRow = { label: string; look: "software" | "hardware" | "fields"; items: Skill[] };
export type LibraryItem = {
  title: string;
  author: string;
  type: "book" | "paper" | "article";
  takeaway: string;
  status: "reading" | "read";
  url?: string;
};
export type Quote = { text: string; source: string };
export type Links = { email: string; github: string; linkedin: string; x: string };
export type Site = {
  /** Where the site lives, used in link previews and the sitemap. */
  url: string;
  name: string;
  title: string;
  role: string;
  statement: string;
  currentlyBuilding: string;
  links: Links;
  experience: { role: string; org: string; dates: string }[];
};

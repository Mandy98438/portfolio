# Portfolio

A portfolio laid out as a circuit board. Next.js, TypeScript, Tailwind. The design brief is in `DESIGN.md`.

```
npm install
npm run dev      # http://localhost:3000
npm run build
```

## Editing content

Everything lives in `content/`. No code changes are needed.

| File | What it holds |
|---|---|
| `site.json` | Name, role, contact links, "currently building" project, experience. Blank links are hidden. |
| `about.mdx` | Bio |
| `projects/*.mdx` | One file per project. The file name is the URL. |
| `simulations/*.mdx` | One file per simulation. Each gets a node on the map and its own page. |
| `notes/*.mdx` | App notes |
| `skills.json` | The three moving skill rows on the about page |
| `library.json` | Parts bin: `[{ "title", "author", "type": "book\|paper\|article", "takeaway", "status": "reading\|read", "url"? }]`. Hidden while empty. |
| `quotes.json` | Errata: `[{ "text", "source" }]` |

### Changing your photo

```
npm run photo -- path/to/photo.png
```

It crops a square around your head and shoulders. Delete `public/photo` to hide the photo.

### Adding photos

Drop image files into `public/projects/<project-file-name>/`. They appear on that project's page in name order, and the file name becomes the caption: `01-top-view.jpg` shows "top view".

### Adding a simulation

Create `content/simulations/my-sim.mdx`. Each part becomes a button, and clicking it shows that part's result.

```yaml
---
designator: SIM4         # sets the order on the map
title: My simulation
summary: One sentence about it.
status: shipped          # active | shipped | draft ("write-up soon") | archived
tool: MATLAB Simulink    # optional
files: https://...       # optional link to the original model (Drive or GitHub)
parts:
  - { name: Controller, text: What this part does., image: /simulations/my-sim/controller.png }
  - { name: Full run, text: What to look for., video: /simulations/my-sim/run.mp4 }
---

What you learned goes here, in Markdown.
```

Put the files in `public/simulations/my-sim/`. Images there that no part uses appear as small thumbnails under "My model".

### Adding a project

Create `content/projects/my-project.mdx`. The first five fields are required; any section you leave out is hidden.

```yaml
---
designator: U9
title: My project
oneLiner: One sentence about it.
cluster: software        # embedded-ai | robotics | power | software
status: active           # active | shipped | draft ("write-up soon") | archived
notice: Work in progress # optional message at the top of the page
showcase: false          # optional, keeps it off the map and lists it under "Course work"
alsoIn: [power]          # extra clusters it should appear under when filtering
stack: [Python]
icon: card               # optional, a name from components/Icon.tsx
date: 2026-01-31
repo: https://...
demo: https://...
video: https://...
features: [First, Second]
diagram:
  nodes: [{ id: a, label: Input, col: 0, row: 0 }, { id: b, label: Output, col: 1, row: 0 }]
  links: [[a, b]]
pinout: [{ name: SDA, function: I2C data }]
ratings: [{ parameter: Latency, value: 200 ms }]
gallery: [{ src: /my-project/photo.jpg, alt: The finished board, caption: Rev B }]   # files go in public/
revisions: [{ date: 2026-01-31, note: First working version }]
---

Results and tradeoffs go here, in Markdown.
```

While `npm run dev` is running, each page lists what is still missing. Visitors never see that note.

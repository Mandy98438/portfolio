import { chamfer, circle, range, rect, type Pt } from "./pcb";

/** Home board, in board units. The page overlay uses the same numbers as percentages. */
export const W = 1600;
export const H = 900;

export const U1 = { x: 940, y: 130, w: 280, h: 280 };
export const U2 = { x: 780, y: 590, w: 220, h: 220 };
export const J1 = { x: 1430, y: 518, w: 150, h: 274 };

const PITCH = 18;
const PIN = 22;

type Net = "u1" | "u2" | "j1";
export type Trace = { d: string; nets: Net[] };

// Pin positions, measured at the outer end of each lead.
const u1x = (k: number) => U1.x + 23 + PITCH * k;
const u1y = (k: number) => U1.y + 23 + PITCH * k;
const u2x = (k: number) => U2.x + 20 + PITCH * k;
const u2y = (k: number) => U2.y + 20 + PITCH * k;
const j1y = (k: number) => 538 + PITCH * k;

const vias: string[] = [];
const dots: string[] = [];
const inline: string[] = [];
const traces: Trace[] = [];
const run = (nets: Net[], pts: Pt[], c = 14) => traces.push({ d: chamfer(pts, c), nets });
const via = (x: number, y: number, r = 5) => vias.push(circle(x, y, r));

// U1 right to J1: the top trace turns last so the bundle never crosses itself.
for (const i of range(8)) {
  const x = 1370 - 14 * i;
  run(["u1", "j1"], [[U1.x + U1.w + PIN, u1y(i)], [x, u1y(i)], [x, j1y(i)], [J1.x - PIN, j1y(i)]]);
  if (i % 3 === 1) inline.push(rect(x - 5, 360 + i * 8, 10, 18));
}
// U1 bottom to U2 top.
for (const i of range(8)) {
  const y = 450 + 14 * i;
  run(["u1", "u2"], [[u1x(i), U1.y + U1.h + PIN], [u1x(i), y], [u2x(i + 2), y], [u2x(i + 2), U2.y - PIN]]);
}
// U1 left, around the name, into U2 left.
for (const i of range(6)) {
  const x = 738 - 12 * i;
  run(["u1", "u2"], [[U1.x - PIN, u1y(9 - i)], [x, u1y(9 - i)], [x, u2y(i)], [U2.x - PIN, u2y(i)]], 18);
  if (i % 2) inline.push(rect(800 + i * 12, u1y(9 - i) - 5, 18, 10));
}
// U2 right to J1.
for (const i of range(6)) {
  const x = 1240 - 14 * i;
  run(["u2", "j1"], [[U2.x + U2.w + PIN, u2y(i + 1)], [x, u2y(i + 1)], [x, j1y(i + 8)], [J1.x - PIN, j1y(i + 8)]]);
  if (i % 2 === 0) inline.push(rect(1290 + i * 14, j1y(i + 8) - 5, 18, 10));
}
// U1 top, out to the SOIC in the upper middle.
for (const i of range(5)) {
  const y = 94 - 12 * i;
  run(["u1"], [[u1x(i), U1.y - PIN], [u1x(i), y], [662, y]], 8);
}
for (const i of range(9)) {
  const x = u1x(i + 5);
  const y = i % 2 ? 50 : 76;
  run(["u1"], [[x, U1.y - PIN], [x, y + 5]]);
  via(x, y);
}
for (const i of range(6)) {
  run(["u1"], [[U1.x + U1.w + PIN, u1y(i + 8)], [1253, u1y(i + 8)]]);
  via(1257, u1y(i + 8), 4);
}
for (const i of range(6)) {
  const x = u1x(i + 8);
  const end = 470 + 18 * (5 - i);
  run(["u1"], [[x, U1.y + U1.h + PIN], [x, 456 + 6 * (5 - i)], [x + 24, 456 + 6 * (5 - i)], [x + 24, end]], 12);
  via(x + 24, end + 5);
}
for (const i of range(4)) {
  const end = 780 + (i % 2) * 34;
  run(["u1"], [[U1.x - PIN, u1y(i)], [end + 5, u1y(i)]]);
  via(end, u1y(i));
  dots.push(circle(860 + i * 8, u1y(i), 2.5));
}
// U2 left to the SOIC in the lower middle, and the short stubs below.
for (const i of range(5)) {
  run(["u2"], [[U2.x - PIN, u2y(i + 6)], [622, u2y(i + 6)]]);
  if (i % 2 === 0) inline.push(rect(660 + i * 10, u2y(i + 6) - 5, 18, 10));
}
for (const i of range(11)) {
  const y = 844 + (i % 2) * 14;
  run(["u2"], [[u2x(i), U2.y + U2.h + PIN], [u2x(i), y]]);
  via(u2x(i), y + 4, 4);
}

// --- Decoration: everything that is not part of a lit net ---
const body: string[] = [];
const lines: string[] = [];
const marks: { x: number; y: number; t: string }[] = [];
const label = (x: number, y: number, t: string) => marks.push({ x, y, t });

function soicH(x: number, y: number, w: number, h: number, pins: number, pitch: number, t: string, start = 12) {
  body.push(rect(x, y, w, h));
  for (const i of range(pins)) body.push(rect(x - 20, y + start + i * pitch - 4, 20, 8), rect(x + w, y + start + i * pitch - 4, 20, 8));
  lines.push(circle(x + 12, y + 12, 3));
  label(x, y - 8, t);
}
function soicV(x: number, y: number, pins: number, t: string) {
  const w = pins * 14 + 6;
  body.push(rect(x, y, w, 30));
  for (const i of range(pins)) body.push(rect(x + 7 + i * 14, y - 12, 7, 12), rect(x + 7 + i * 14, y + 30, 7, 12));
  label(x + w + 6, y + 19, t);
}
function passive(x: number, y: number, t: string, vertical = false) {
  if (vertical) body.push(rect(x, y, 16, 12), rect(x, y + 22, 16, 12)), lines.push(rect(x + 2, y + 12, 12, 10));
  else body.push(rect(x, y, 12, 16), rect(x + 22, y, 12, 16)), lines.push(rect(x + 12, y + 2, 10, 12));
  label(x, y - 5, t);
}
function hole(x: number, y: number, r = 18) {
  body.push(circle(x, y, r));
  lines.push(circle(x, y, r * 0.55));
}

// Corners and board-edge connector, top left
[[56, 56], [1544, 56], [56, 844], [1544, 844]].forEach(([x, y]) => hole(x, y));
body.push(rect(110, 48, 270, 76));
lines.push(rect(122, 60, 246, 52));
for (const r of range(2)) for (const i of range(11)) lines.push(circle(140 + i * 21, 74 + r * 24, 5));
label(110, 140, "J3");
for (const i of range(6)) {
  lines.push(chamfer([[140 + i * 21, 104], [140 + i * 21, 168 - i * 7], [300 + i * 22, 168 - i * 7], [300 + i * 22, 196]], 10));
  lines.push(circle(300 + i * 22, 201, 5));
}
passive(150, 190, "R2");
passive(206, 190, "R3");
passive(82, 190, "C13");
soicH(500, 34, 142, 84, 6, 12, "", 12);
label(540, 80, "U6");
for (const i of range(5)) {
  lines.push(chamfer([[480, 46 + i * 12], [440 - i * 10, 46 + i * 12], [440 - i * 10, 150 + i * 6]], 8));
  lines.push(circle(440 - i * 10, 155 + i * 6, 4));
}
passive(500, 160, "C4");
passive(560, 160, "C5");
passive(620, 160, "R1");
passive(690, 130, "C6", true);

// Crystal and via field between U1 and U2
body.push(rect(782, 350, 96, 46));
lines.push(circle(830, 373, 16), rect(792, 360, 76, 26));
label(782, 343, "Y1");
for (const r of range(2)) for (const i of range(5)) if ((i + r) % 4 !== 3) lines.push(circle(784 + i * 20, 412 + r * 20, 4));

// Right-hand bank of drivers
range(4).forEach((r) => soicV(1410, 120 + r * 88, 5, `U${10 + r}`));
range(4).forEach((r) => {
  passive(1536, 108 + r * 88, `C${20 + r}`, true);
  range(5).forEach((i) => {
    lines.push(`M${1420.5 + i * 14} ${162 + r * 88}v${10 + (i % 2) * 8}`, circle(1420.5 + i * 14, 176 + r * 88 + (i % 2) * 8, 4));
  });
});
// Between the buses
range(3).forEach((i) => passive(1120 + i * 48, 588, `C${30 + i}`));
for (const r of range(2)) for (const i of range(6)) if ((i * 3 + r) % 5) lines.push(circle(1060 + i * 20, 790 + r * 22, 4.5));
range(4).forEach((i) => passive(1220 + i * 54, 826, `R${12 + i}`));

// Lower left: SOIC fed by U2, memory slots and their fan-out
soicH(460, 702, 142, 104, 5, 18, "U7", 16);
for (const s of range(2)) {
  const y = 762 + s * 46;
  body.push(rect(110, y, 290, 26));
  for (const i of range(32)) lines.push(`M${116 + i * 9} ${y - 7}v7M${116 + i * 9} ${y + 26}v7`);
  label(84, y + 18, `J${4 + s}`);
}
for (const i of range(5)) {
  lines.push(chamfer([[440, 718 + i * 18], [430 - i * 5, 718 + i * 18], [430 - i * 5, 684 + i * 7], [256 - i * 12, 684 + i * 7]], 8));
  lines.push(circle(252 - i * 12, 684 + i * 7, 4));
}
soicV(96, 698, 5, "U8");
passive(250, 731, "R4");
passive(310, 731, "R5");
passive(470, 840, "R6");
passive(530, 840, "R7");
for (const i of range(9)) if (i % 4 !== 2) lines.push(circle(610 + i * 16, 846 - (i % 2) * 10, 4));

const qfp = (u: { x: number; y: number; w: number }, n: number, off: number) =>
  range(n)
    .map((k) => {
      const p = off + PITCH * k - 4;
      return [
        rect(u.x + p, u.y - PIN, 8, PIN),
        rect(u.x + p, u.y + u.w, 8, PIN),
        rect(u.x - PIN, u.y + p, PIN, 8),
        rect(u.x + u.w, u.y + p, PIN, 8),
      ].join("");
    })
    .join("");

export const board = {
  traces,
  vias: vias.join(""),
  dots: dots.join(""),
  inline: inline.join(""),
  body: body.join(""),
  lines: lines.join(""),
  marks: marks.filter((m) => m.t),
  outline: chamfer([[800, 14], [1586, 14], [1586, 886], [14, 886], [14, 14], [800, 14]], 26),
  pins: {
    u1: qfp(U1, 14, 23),
    u2: qfp(U2, 11, 20),
    j1: range(14).map((k) => rect(J1.x - PIN, j1y(k) - 4, PIN, 8)).join(""),
  },
  // Large outlined designators, shown only on the light "Silk" layer.
  silk: [
    { x: 1250, y: 118, t: "U1" },
    { x: 1030, y: 828, t: "U2" },
    { x: 1440, y: 506, t: "J1" },
    { x: 540, y: 226, t: "R1" },
  ],
};

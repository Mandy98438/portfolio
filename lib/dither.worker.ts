/// <reference lib="webworker" />
// Draws the living background off the main thread, so it can never delay the page.
import type { DitherState } from "./dither";

const TILE = 12; // dots per tile, so shading changes in visible blocks
const FPS = 12;

// 8x8 Bayer matrix: the order in which dots switch on as an area gets brighter.
const BAYER = Array.from({ length: 64 }, (_, i) => {
  const [x, y] = [i % 8, i >> 3];
  let v = 0;
  for (let b = 0; b < 3; b++) v = (v << 2) | ((((x >> b) ^ (y >> b)) & 1) << 1) | ((y >> b) & 1);
  return (v + 0.5) / 64;
});

function hash(x: number, y: number, z: number) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647 - 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const ease = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** One random value per tile, sliding to a new value over time. */
function flicker(x: number, y: number, t: number) {
  const z = Math.floor(t);
  return mix(hash(x, y, z), hash(x, y, z + 1), ease(t - z));
}
/** Smooth noise over tiles, for the large drifting clouds. */
function cloud(x: number, y: number, t: number) {
  const [ix, iy] = [Math.floor(x), Math.floor(y)];
  const [fx, fy] = [ease(x - ix), ease(y - iy)];
  return mix(
    mix(flicker(ix, iy, t), flicker(ix + 1, iy, t), fx),
    mix(flicker(ix, iy + 1, t), flicker(ix + 1, iy + 1, t), fx),
    fy,
  );
}


let ctx: OffscreenCanvasRenderingContext2D;
let image: ImageData;
let dots: Uint32Array;
let state: DitherState;
let clock = 40;
let last = 0;
let timer = 0;
let heat = 0;

function draw() {
  const { width: W, height: H } = image;
  const size = TILE * state.cell;
  dots.fill(0);
  for (let ty = 0; ty * TILE < H; ty++) {
    const depth = (ty * TILE) / H;
    for (let tx = 0; tx * TILE < W; tx++) {
      const [px, py] = [tx * size, ty * size];
      const soft = cloud(tx / 7 + clock * 0.03, ty / 3.5, clock * 0.12);
      const block = flicker(tx >> 1, ty, clock * 0.16 + hash(tx >> 1, ty, 7));
      // Soft clouds near the top, hard bright blocks towards the bottom.
      let v = Math.max(0, soft - 0.3) * 0.8 + Math.max(0, block - 0.62) * mix(0.1, 1.9, depth * depth);
      const d = Math.hypot(px + size / 2 - state.pointer[0], py + size / 2 - state.pointer[1]);
      v += heat * Math.max(0, 1 - d / 220) * 0.35;
      for (const [left, top, right, bottom, keep] of state.zones)
        if (px < right + 10 && px + size > left - 10 && py < bottom + 6 && py + size > top - 6) v *= keep;
      if (v < 0.008) continue;
      const [x1, y1] = [Math.min(W, (tx + 1) * TILE), Math.min(H, (ty + 1) * TILE)];
      for (let y = ty * TILE; y < y1; y++)
        for (let x = tx * TILE; x < x1; x++) if (v > BAYER[(y & 7) * 8 + (x & 7)]) dots[y * W + x] = state.ink;
    }
  }
  ctx.putImageData(image, 0, 0);
}

function loop() {
  const now = performance.now();
  clock += Math.min(0.25, (now - last) / 1000);
  last = now;
  heat *= 0.96;
  draw();
  timer = self.setTimeout(loop, 1000 / FPS);
}

self.onmessage = ({ data }: MessageEvent<Partial<DitherState> & { canvas?: OffscreenCanvas }>) => {
  const { canvas, ...next } = data;
  if (canvas) ctx = canvas.getContext("2d")!;
  state = { ...state, ...next };
  if (next.pointer) heat = 1;
  if (next.width && next.height) {
    ctx.canvas.width = next.width;
    ctx.canvas.height = next.height;
    image = ctx.createImageData(next.width, next.height);
    dots = new Uint32Array(image.data.buffer);
  }
  if (next.still !== undefined) {
    clearTimeout(timer);
    if (!next.still) loop();
  }
  if (state.still && !next.pointer) draw();
};

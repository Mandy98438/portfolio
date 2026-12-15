/** Three-phase bridge inverter with a balanced star-connected resistive load and ideal switches. Angles in degrees. */
export type Mode = 120 | 180;

// Start angle of each switch, as [top, bottom] for legs A, B and C (S1/S4, S3/S6, S5/S2).
const START = [
  [0, 180],
  [120, 300],
  [240, 60],
];
const on = (deg: number, start: number, mode: Mode) => (((deg - start) % 360) + 360) % 360 < mode;

/** Which switches are on, and the three phase voltages as a share of the DC supply. */
export function inverter(deg: number, mode: Mode) {
  const legs = START.map(([top, bottom]) => ({ top: on(deg, top, mode), bottom: on(deg, bottom, mode) }));
  const joined = legs.filter((l) => l.top || l.bottom);
  const star = joined.filter((l) => l.top).length / joined.length; // voltage of the star point
  return { legs, volts: legs.map((l) => (l.top ? 1 - star : l.bottom ? -star : 0)) };
}

/** RMS phase voltage as a share of the DC supply. */
export const phaseRms = (mode: Mode) => (mode === 120 ? 1 / Math.sqrt(6) : Math.SQRT2 / 3);

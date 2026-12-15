/**
 * Three-phase half-controlled bridge with ideal switches and steady load current.
 * Angles are in degrees; voltages are in units of the peak phase voltage.
 */
const sin = (deg: number) => Math.sin((deg * Math.PI) / 180);

/** Highest possible output: the peak line-to-line voltage. */
export const PEAK = Math.sqrt(3);

/** The three supply voltages. */
export const supply = (deg: number) => [sin(deg), sin(deg - 120), sin(deg + 120)];

/** What the bridge is doing at one instant: the conducting thyristor (0-2), the conducting diode (0-2) and the output. */
export function bridge(deg: number, alpha: number) {
  const phases = supply(deg);
  // Each thyristor fires alpha after its phase becomes the highest, then holds for a third of a cycle.
  const thyristor = Math.floor((((deg - 30 - alpha) % 360) + 360) % 360 / 120);
  const diode = phases.indexOf(Math.min(...phases));
  return { thyristor, diode, volts: phases[thyristor] - phases[diode] };
}

/** Average output as a share of the maximum, which is reached at alpha = 0. */
export const averageShare = (alpha: number) => (1 + Math.cos((alpha * Math.PI) / 180)) / 2;
/** Average output at alpha = 0. */
export const AVERAGE_MAX = (3 * Math.sqrt(3)) / Math.PI;

/** SEPIC converter, stepped through every switching cycle from a cold start. Values match the original Simulink model. */
export const VIN = 12;
export const FREQ = 50e3;
const L = 220e-6; // both inductors
const C1 = 22e-6;
const C2 = 100e-6;
const R = 24;
const DIODE = 0.7; // forward drop
const ON_R = 0.01; // diode and switch
const COIL_R = 0.05; // each inductor
const STEPS = 100; // per switching cycle

export const SPAN = 0.015; // seconds simulated

/** Output voltage once per switching cycle, then both inductor currents through the last two cycles. */
export function sepic(duty: number) {
  const dt = 1 / FREQ / STEPS;
  const cycles = Math.round(SPAN * FREQ);
  let [i1, i2, v1, vo] = [0, 0, 0, 0];
  const volts = [0];
  const ripple: [number, number][] = [];
  for (let c = 0; c < cycles; c++) {
    for (let s = 0; s < STEPS; s++) {
      if (s + 0.5 < duty * STEPS) {
        // Switch on: the input fills L1 and the coupling capacitor fills L2.
        const drop = ON_R * (i1 + i2);
        i1 += (dt * (VIN - drop - COIL_R * i1)) / L;
        i2 += (dt * (v1 - drop - COIL_R * i2)) / L;
        v1 -= (dt * i2) / C1;
        vo -= (dt * vo) / R / C2;
      } else if (i1 + i2 > 0) {
        // Switch off: both inductors empty through the diode into the output.
        const out = vo + DIODE + ON_R * (i1 + i2);
        i1 += (dt * (VIN - v1 - out - COIL_R * i1)) / L;
        i2 -= (dt * (out + COIL_R * i2)) / L;
        v1 += (dt * i1) / C1;
        vo += (dt * (i1 + i2 - vo / R)) / C2;
      } else {
        // Diode blocked: the same current circulates through both inductors.
        i1 += (dt * (VIN - v1 - 2 * COIL_R * i1)) / (2 * L);
        i2 = -i1;
        v1 += (dt * i1) / C1;
        vo -= (dt * vo) / R / C2;
      }
      if (c >= cycles - 2) ripple.push([i1, i2]);
    }
    volts.push(vo);
  }
  return { volts, ripple, settled: vo };
}

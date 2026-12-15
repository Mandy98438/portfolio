"use client";
import { useState } from "react";
import { AVERAGE_MAX, averageShare, bridge, PEAK, supply } from "@/lib/semiconverter";
import { LivePanel, useLoop } from "./LivePanel";

const CYCLE_MS = 6000;
const COL = [130, 210, 290];
const IN = [104, 124, 144];
const [TOP, BOTTOM, LOAD] = [28, 220, 390];
const PLOT = { x: 34, y: 16, w: 412, h: 116 };
const px = (deg: number) => PLOT.x + (deg / 360) * PLOT.w;
const py = (v: number) => PLOT.y + PLOT.h * (1 - v / PEAK);

const DEGS = Array.from({ length: 361 }, (_, d) => d);
const line = (y: (deg: number) => number) => DEGS.map((d) => `${d ? "L" : "M"}${px(d).toFixed(1)} ${y(d).toFixed(1)}`).join("");
/** A row of on/off pulses, for gate signals and conduction. Row 0 is at the top. */
const pulses = (row: number, rows: number, on: (deg: number) => boolean) => {
  const h = PLOT.h / rows;
  return line((d) => PLOT.y + h * (row + (on(d) ? 0.22 : 0.88)));
};

/** What the lower screen can show. A part in the simulation file picks one with `view:`. */
const VIEWS = {
  supply: "Supply voltage of phases A, B and C over one cycle",
  gates: "Gate pulses of thyristors T1, T2 and T3 over one cycle",
  switches: "When each thyristor and diode conducts over one cycle",
  output: "Output voltage over one cycle",
} as const;
type View = keyof typeof VIEWS;

export function SemiconverterLive({ view: wanted }: { view?: string }) {
  const view: View = wanted && wanted in VIEWS ? (wanted as View) : "output";
  const [alpha, setAlpha] = useState(45);
  const { at, ...loop } = useLoop(CYCLE_MS, 80 / 360);
  const deg = at * 360;

  const now = bridge(deg, alpha);
  const share = averageShare(alpha);
  const py1 = (v: number) => PLOT.y + (PLOT.h * (1 - v)) / 2; // for the supply, which swings from -1 to 1
  const rows = view === "gates" ? ["T1", "T2", "T3"] : ["T1", "T2", "T3", "D1", "D2", "D3"];
  const pulsed = view === "gates" || view === "switches";
  const fired = (i: number, d: number) => (((d - 30 - alpha - 120 * i) % 360) + 360) % 360 < 12;
  const lit = (on: boolean) => ({ stroke: on ? "var(--copper)" : "var(--part)", strokeWidth: on ? 3 : 1.5 });
  const [t, d] = [COL[now.thyristor], COL[now.diode]];
  // When the thyristor and diode share a leg, the load current circulates and the supply is idle.
  const supplied = now.thyristor !== now.diode;

  return (
    <LivePanel
      {...loop}
      slider={{ label: "Firing angle", min: 0, max: 180, step: 5, value: alpha, unit: "°", onChange: setAlpha }}
      result={<>Average output{view === "output" && " (dashed line)"}: <span className="font-mono text-text tabular-nums">{Math.round(share * 100)}%</span> of maximum</>}
    >
      <svg viewBox="0 0 468 160" className="w-full" fill="none" role="img" aria-label={`${VIEWS[view]}, at a firing angle of ${alpha} degrees. The average output is ${Math.round(share * 100)} percent of the maximum.`}>
        <path d={[0, 90, 180, 270, 360].map((a) => `M${px(a)} ${PLOT.y}v${PLOT.h}`).join("") + `M${PLOT.x} ${py(0)}h${PLOT.w}`} stroke="var(--deco)" />
        <g stroke="var(--part)" strokeWidth="2" strokeLinejoin="round">
          {view === "output" && (
            <>
              <path d={`M${PLOT.x} ${py(share * AVERAGE_MAX)}h${PLOT.w}`} stroke="var(--text)" strokeDasharray="5 5" strokeWidth="1" />
              <path d={line((d) => py(bridge(d, alpha).volts))} />
            </>
          )}
          {view === "supply" && [0, 1, 2].map((i) => <path key={i} d={line((d) => py1(supply(d)[i]))} strokeDasharray={["", "9 4", "2 4"][i]} />)}
          {view === "gates" && [0, 1, 2].map((i) => <path key={i} d={pulses(i, 3, (d) => fired(i, d))} />)}
          {view === "switches" && rows.map((r, i) => <path key={r} d={pulses(i, 6, (d) => (i < 3 ? bridge(d, alpha).thyristor === i : bridge(d, alpha).diode === i - 3))} />)}
        </g>
        <path d={`M${px(deg)} ${PLOT.y}v${PLOT.h}`} stroke="var(--copper)" />
        {view === "output" && <circle cx={px(deg)} cy={py(now.volts)} r="4.5" fill="var(--copper)" />}
        {view === "supply" && supply(deg).map((v, i) => <circle key={i} cx={px(deg)} cy={py1(v)} r="4" fill="var(--copper)" />)}
        <g fill="var(--text)" fontFamily="var(--font-mono)" fontSize="11" textAnchor="middle">
          {[0, 90, 180, 270, 360].map((a) => <text key={a} x={px(a)} y="151">{a}°</text>)}
          {view === "output" && <text x="16" y={PLOT.y + 10}>Vo</text>}
          {pulsed && rows.map((r, i) => <text key={r} x="16" y={PLOT.y + (PLOT.h / rows.length) * (i + 0.5) + 5}>{r}</text>)}
          {view === "supply" && ["A", "B", "C"].map((r, i) => <text key={r} x={px(90 + 120 * i)} y={PLOT.y - 3}>{r}</text>)}
        </g>
      </svg>

      <svg viewBox="0 0 460 250" className="mx-auto max-h-64 w-full border-t border-part" fill="none" role="img" aria-label="Bridge circuit: three thyristors on top, three diodes below, feeding a DC load. The parts carrying current are highlighted.">
        <g stroke="var(--part)" strokeWidth="1.5">
          <path d={`M${COL[0]} ${TOP}H${LOAD}V90M${LOAD} 158V${BOTTOM}H${COL[0]}`} />
          {COL.map((x, i) => <path key={x} d={`M${x} ${TOP}V${BOTTOM}M44 ${IN[i]}H${x}`} />)}
        </g>
        <path
          d={`M${t} ${IN[now.thyristor]}V${TOP}H${LOAD}V90M${LOAD} 158V${BOTTOM}H${d}V${IN[now.diode]}` + (supplied ? `M44 ${IN[now.thyristor]}H${t}M44 ${IN[now.diode]}H${d}` : `M${t} ${IN[now.thyristor]}V${IN[now.diode]}`)}
          stroke="var(--copper)"
          strokeWidth="3"
        />
        <rect x={LOAD - 22} y="90" width="44" height="68" fill="var(--part-fill)" stroke="var(--part)" strokeWidth="2" />
        {COL.map((x, i) => (
          <g key={x} fill="var(--part-fill)">
            <path d={`M${x - 13} 75h26l-13 -20zM${x - 13} 55h26`} {...lit(now.thyristor === i)} />
            <path d={`M${x + 7} 55l11 -11`} {...lit(now.thyristor === i)} />
            <path d={`M${x - 13} 193h26l-13 -20zM${x - 13} 173h26`} {...lit(now.diode === i)} />
            <circle cx={x} cy={IN[i]} r="3.5" fill="var(--part)" />
            <circle cx="40" cy={IN[i]} r="4" stroke="var(--part)" strokeWidth="1.5" />
          </g>
        ))}
        <g fill="var(--text)" fontFamily="var(--font-mono)" fontSize="12">
          {COL.map((x, i) => (
            <g key={x}>
              <text x={x + 19} y="71">T{i + 1}</text>
              <text x={x + 19} y="189">D{i + 1}</text>
              <text x="20" y={IN[i] + 4}>{"ABC"[i]}</text>
            </g>
          ))}
          <text x={LOAD} y="128" textAnchor="middle">Load</text>
        </g>
      </svg>
    </LivePanel>
  );
}

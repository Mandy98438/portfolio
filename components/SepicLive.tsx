"use client";
import { useMemo, useState } from "react";
import { sepic, SPAN, VIN } from "@/lib/sepic";
import { LivePanel, useLoop } from "./LivePanel";

const PLOT = { x: 34, y: 14, w: 412, h: 118 };
const MAX_V = 50;
const [MIN_A, MAX_A] = [-0.5, 3.5];
const path = (pts: number[], y: (v: number) => number) => pts.map((v, i) => `${i ? "L" : "M"}${(PLOT.x + (i / (pts.length - 1)) * PLOT.w).toFixed(1)} ${y(v).toFixed(1)}`).join("");
const vy = (v: number) => PLOT.y + PLOT.h * (1 - v / MAX_V);
const ay = (a: number) => PLOT.y + PLOT.h * (1 - (a - MIN_A) / (MAX_A - MIN_A));

const [TOP, BOTTOM] = [40, 180];
const [X_IN, X_SW, X_L2, X_C2, X_R] = [40, 150, 240, 340, 410];
/** A coil drawn as four bumps, 48 units long. */
const coil = "c0 -12 12 -12 12 0".repeat(4);
const coilDown = "c12 0 12 12 0 12".repeat(4);

export function SepicLive({ view }: { view?: string }) {
  const cycle = view === "cycle";
  const [percent, setPercent] = useState(67);
  const duty = percent / 100;
  const { volts, ripple, settled } = useMemo(() => sepic(duty), [duty]);
  const { at, ...loop } = useLoop(cycle ? 8000 : 10000, 0.05);
  const on = (at * (cycle ? 2 : 6)) % 1 < duty;
  const x = PLOT.x + at * PLOT.w;
  const v = volts[Math.round(at * (volts.length - 1))];
  const [i1, i2] = ripple[Math.round(at * (ripple.length - 1))];
  const label = cycle ? "Current in both inductors over two switching cycles" : `Output voltage from switch-on to ${SPAN * 1000} milliseconds`;

  return (
    <LivePanel
      {...loop}
      slider={{ label: "Switch on-time", min: 30, max: 70, step: 1, value: percent, unit: "%", onChange: setPercent }}
      result={<>Output settles at <span className="font-mono text-text tabular-nums">{settled.toFixed(1)} V</span> from a {VIN} V input</>}
    >
      <svg viewBox="0 0 468 160" className="w-full" fill="none" role="img" aria-label={`${label}, with the switch on for ${percent} percent of each cycle. The output settles at ${settled.toFixed(1)} volts.`}>
        <path d={[0, 1, 2, 3, 4].map((k) => `M${PLOT.x + (k / 4) * PLOT.w} ${PLOT.y}v${PLOT.h}`).join("") + (cycle ? [0, 1, 2, 3].map((a) => `M${PLOT.x} ${ay(a)}h${PLOT.w}`) : [0, 10, 20, 30, 40, 50].map((a) => `M${PLOT.x} ${vy(a)}h${PLOT.w}`)).join("")} stroke="var(--deco)" />
        {cycle ? (
          <g stroke="var(--part)" strokeWidth="2">
            <path d={path(ripple.map((r) => r[0]), ay)} />
            <path d={path(ripple.map((r) => r[1]), ay)} strokeDasharray="7 4" />
          </g>
        ) : (
          <>
            <path d={`M${PLOT.x} ${vy(VIN)}h${PLOT.w}`} stroke="var(--text)" strokeDasharray="5 5" />
            <path d={path(volts, vy)} stroke="var(--part)" strokeWidth="2" strokeLinejoin="round" />
          </>
        )}
        <path d={`M${x} ${PLOT.y}v${PLOT.h}`} stroke="var(--copper)" />
        {(cycle ? [ay(i1), ay(i2)] : [vy(v)]).map((cy, k) => <circle key={k} cx={x} cy={cy} r="4" fill="var(--copper)" />)}
        <g fill="var(--text)" fontFamily="var(--font-mono)" fontSize="11" textAnchor="middle">
          {cycle ? [0, 1, 2, 3].map((a) => <text key={a} x="17" y={ay(a) + 4}>{a}A</text>) : [0, 20, 40].map((a) => <text key={a} x="17" y={vy(a) + 4}>{a}V</text>)}
          {!cycle && <text x={PLOT.x + PLOT.w - 24} y={vy(VIN) - 5}>Input</text>}
          {cycle && (
            <>
              <text x={PLOT.x + 40} y={ay(ripple[0][0]) - 12}>L1</text>
              <text x={PLOT.x + 40} y={ay(ripple[0][1]) + 12}>L2</text>
            </>
          )}
          {(cycle ? ["0", "10", "20", "30", "40µs"] : ["0", "", "7.5", "", "15ms"]).map((n, k) => <text key={k} x={PLOT.x + (k / 4) * PLOT.w} y="151">{n}</text>)}
        </g>
      </svg>

      <svg viewBox="0 0 460 206" className="mx-auto max-h-60 w-full border-t border-part" fill="none" role="img" aria-label={`SEPIC circuit with the switch ${on ? "closed: both inductors are filling" : "open: both inductors are emptying into the output"}. Paths carrying current are highlighted.`}>
        <g stroke="var(--part)" strokeWidth="1.5">
          <path d={`M${X_IN} 97V${TOP}H70${coil}H188M200 ${TOP}H282M302 ${TOP}H${X_R}V88M${X_R} 132V${BOTTOM}H${X_IN}V123`} />
          <path d={`M${X_SW} ${TOP}V88M${X_SW} 116V${BOTTOM}M${X_L2} ${TOP}V82${coilDown}V${BOTTOM}M${X_C2} ${TOP}V104M${X_C2} 114V${BOTTOM}`} />
        </g>
        <g stroke="var(--copper)" strokeWidth="3">
          {on ? (
            <>
              <path d={`M${X_IN} 97V${TOP}H70${coil}H${X_SW}V88M${X_SW} 116V${BOTTOM}H${X_IN}V123`} />
              <path d={`M${X_SW} ${TOP}H188M200 ${TOP}H${X_L2}V82${coilDown}V${BOTTOM}H${X_SW}`} />
            </>
          ) : (
            <>
              <path d={`M${X_IN} 97V${TOP}H70${coil}H188M200 ${TOP}H282M302 ${TOP}H${X_R}V88M${X_R} 132V${BOTTOM}H${X_IN}V123`} />
              <path d={`M${X_L2} ${TOP}V82${coilDown}V${BOTTOM}M${X_C2} ${TOP}V104M${X_C2} 114V${BOTTOM}`} />
            </>
          )}
        </g>
        <g stroke="var(--part)" strokeWidth="2.5">
          <path d={`M188 28v24M200 28v24M${X_C2 - 13} 104h26M${X_C2 - 13} 114h26`} />
          <path d={`M282 29v22l20 -11zM302 29v22`} fill="var(--part-fill)" stroke={on ? "var(--part)" : "var(--copper)"} />
          <path d={on ? `M${X_SW} 88v28` : `M${X_SW} 116l-14 -24`} stroke={on ? "var(--copper)" : "var(--part)"} />
        </g>
        <circle cx={X_SW} cy="88" r="3" fill="var(--part)" />
        <circle cx={X_SW} cy="116" r="3" fill="var(--part)" />
        <circle cx={X_IN} cy="110" r="13" fill="var(--part-fill)" stroke="var(--part)" strokeWidth="2" />
        <rect x={X_R - 8} y="88" width="16" height="44" fill="var(--part-fill)" stroke="var(--part)" strokeWidth="2" />
        <g fill="var(--text)" fontFamily="var(--font-mono)" fontSize="11" textAnchor="middle">
          <text x={X_IN} y="114">DC</text>
          <text x="94" y="22">L1</text>
          <text x="194" y="22">C1</text>
          <text x="292" y="22">D</text>
          <text x={X_SW + 18} y="106">S</text>
          <text x={X_L2 + 24} y="110">L2</text>
          <text x={X_C2 + 25} y="113">C2</text>
          <text x={X_R + 26} y="114">Load</text>
          <text x={(X_SW + X_L2) / 2} y="198">{on ? "Switch on: inductors fill" : "Switch off: inductors feed the load"}</text>
        </g>
      </svg>
    </LivePanel>
  );
}

"use client";
import { useState } from "react";
import { inverter, type Mode, phaseRms } from "@/lib/inverter";
import { LivePanel, useLoop } from "./LivePanel";

const LEG = [120, 195, 270];
const TAP = [92, 115, 138];
const [TOP, BOTTOM, SOURCE, STAR] = [18, 212, 46, 420];
const PLOT = { x: 34, y: 8, w: 412, row: 46 };
const MAX = 24; // volts: two thirds of the largest supply
const px = (deg: number) => PLOT.x + (deg / 720) * PLOT.w;

export function InverterLive({ view }: { view?: string }) {
  const mode: Mode = view === "180" ? 180 : 120;
  const [supply, setSupply] = useState(24);
  const { at, ...loop } = useLoop(9000, 0.06);
  const deg = at * 720; // two cycles
  const now = inverter(deg, mode);
  const mid = (i: number) => PLOT.y + PLOT.row * (i + 0.5);
  const y = (i: number, share: number) => mid(i) - ((share * supply) / MAX) * (PLOT.row / 2 - 3);
  const wave = (i: number) => {
    let d = "";
    // The output only changes every 60 degrees, so twelve flat steps draw two cycles.
    for (let k = 0; k < 12; k++) {
      const v = y(i, inverter(k * 60 + 30, mode).volts[i]).toFixed(1);
      d += `${k ? "V" : `M${PLOT.x} `}${v}H${px((k + 1) * 60)}`;
    }
    return d;
  };
  const tops = LEG.filter((_, i) => now.legs[i].top);
  const bottoms = LEG.filter((_, i) => now.legs[i].bottom);
  const hot = { stroke: "var(--copper)", strokeWidth: 3 };
  const rms = (phaseRms(mode) * supply).toFixed(1);

  return (
    <LivePanel
      {...loop}
      slider={{ label: "DC supply", min: 12, max: 36, step: 2, value: supply, unit: "V", onChange: setSupply }}
      result={<>Phase voltage: <span className="font-mono text-text tabular-nums">{rms} V</span> RMS</>}
    >
      <svg viewBox="0 0 468 166" className="w-full" fill="none" role="img" aria-label={`Phase voltages A, B and C over two cycles with ${mode} degree conduction and a ${supply} volt supply. Each is ${rms} volts RMS.`}>
        <path d={[0, 180, 360, 540, 720].map((a) => `M${px(a)} ${PLOT.y}v${PLOT.row * 3}`).join("") + [0, 1, 2].map((i) => `M${PLOT.x} ${mid(i)}h${PLOT.w}`).join("")} stroke="var(--deco)" />
        {[0, 1, 2].map((i) => <path key={i} d={wave(i)} stroke="var(--part)" strokeWidth="2" />)}
        <path d={`M${px(deg)} ${PLOT.y}v${PLOT.row * 3}`} stroke="var(--copper)" />
        {now.volts.map((v, i) => <circle key={i} cx={px(deg)} cy={y(i, v)} r="4" fill="var(--copper)" />)}
        <g fill="var(--text)" fontFamily="var(--font-mono)" fontSize="11" textAnchor="middle">
          {["A", "B", "C"].map((n, i) => <text key={n} x="18" y={mid(i) + 4}>{n}</text>)}
          {[0, 10, 20, 30, 40].map((ms, i) => <text key={ms} x={px(i * 180)} y="161">{ms}{i === 4 ? "ms" : ""}</text>)}
        </g>
      </svg>

      <svg viewBox="0 0 460 236" className="mx-auto max-h-64 w-full border-t border-part" fill="none" role="img" aria-label="Inverter circuit: six switches in three legs feeding a star load. Closed switches and the paths carrying current are highlighted.">
        <g stroke="var(--part)" strokeWidth="1.5">
          <path d={`M${SOURCE} ${TOP}H${LEG[2]}M${SOURCE} ${BOTTOM}H${LEG[2]}M${SOURCE} ${TOP}V103M${SOURCE} 127V${BOTTOM}M${STAR} ${TAP[0]}V${TAP[2]}`} />
          {LEG.map((x, i) => <path key={x} d={`M${x} ${TOP}V40M${x} 66V164M${x} 190V${BOTTOM}M${x} ${TAP[i]}H${STAR}`} />)}
        </g>
        <g {...hot}>
          {tops.length > 0 && <path d={`M${SOURCE} 103V${TOP}H${Math.max(...tops)}`} />}
          {bottoms.length > 0 && <path d={`M${SOURCE} 127V${BOTTOM}H${Math.max(...bottoms)}`} />}
          {LEG.map((x, i) => {
            const { top, bottom } = now.legs[i];
            if (!top && !bottom) return null;
            return <path key={x} d={`M${x} ${top ? TOP : BOTTOM}V${TAP[i]}H${STAR}V${TAP[1]}`} />;
          })}
        </g>
        {LEG.map((x, i) =>
          [now.legs[i].top, now.legs[i].bottom].map((closed, k) => {
            const top = k ? 164 : 40;
            return (
              <g key={`${x}${k}`}>
                <rect x={x - 14} y={top - 2} width="28" height="30" fill="var(--board)" />
                <path d={closed ? `M${x} ${top - 2}v30` : `M${x} ${top + 26}l-12 -22`} stroke={closed ? "var(--copper)" : "var(--part)"} strokeWidth={closed ? 3 : 2} />
                <circle cx={x} cy={top} r="3" fill="var(--part)" />
                <circle cx={x} cy={top + 26} r="3" fill="var(--part)" />
                <text x={x + 14} y={top + 17} fill="var(--text)" fontFamily="var(--font-mono)" fontSize="11">S{[[1, 4], [3, 6], [5, 2]][i][k]}</text>
              </g>
            );
          }),
        )}
        {TAP.map((ty, i) => (
          <g key={ty}>
            <rect x="345" y={ty - 7} width="44" height="14" fill="var(--part-fill)" stroke="var(--part)" strokeWidth="1.5" />
            <circle cx={LEG[i]} cy={ty} r="3.5" fill="var(--part)" />
            <text x="330" y={ty - 5} fill="var(--text)" fontFamily="var(--font-mono)" fontSize="11">{"ABC"[i]}</text>
          </g>
        ))}
        <circle cx={SOURCE} cy="115" r="13" fill="var(--part-fill)" stroke="var(--part)" strokeWidth="2" />
        <g fill="var(--text)" fontFamily="var(--font-mono)" fontSize="11" textAnchor="middle">
          <text x={SOURCE} y="119">DC</text>
          <text x="367" y="166">Load</text>
        </g>
      </svg>
    </LivePanel>
  );
}

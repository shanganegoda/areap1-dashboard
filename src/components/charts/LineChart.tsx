import type { LineSeries } from "../../lib/compute";

type Props = {
  series: LineSeries[];
  xLabels: string[];
  yMin: number;
  yMax: number;
  fmt?: (v: number) => string;
};

const W = 340;
const H = 210;
const PAD_L = 30;
const PAD_R = 12;
const PAD_T = 12;
const PAD_B = 26;
const PLOT_W = W - PAD_L - PAD_R;
const PLOT_H = H - PAD_T - PAD_B;

export function LineChart({ series, xLabels, yMin, yMax, fmt }: Props) {
  const n = xLabels.length;
  const xAt = (i: number) => PAD_L + (n <= 1 ? PLOT_W / 2 : (i / (n - 1)) * PLOT_W);
  const yAt = (v: number) => PAD_T + (1 - (v - yMin) / ((yMax - yMin) || 1)) * PLOT_H;

  const ticks = 4;
  const gridVals = Array.from({ length: ticks + 1 }, (_, t) => yMin + (t / ticks) * (yMax - yMin));

  const showZero = yMin < 0 && yMax > 0;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: "block" }}>
      {gridVals.map((val, t) => (
        <g key={`g${t}`}>
          <line x1={PAD_L} x2={W - PAD_R} y1={yAt(val)} y2={yAt(val)} stroke="#F0E8DF" strokeWidth={1} />
          <text x={PAD_L - 6} y={yAt(val) + 3} textAnchor="end" fontSize={9} fill="#A79E95">
            {fmt ? fmt(val) : Math.round(val)}
          </text>
        </g>
      ))}
      {showZero && (
        <line
          x1={PAD_L}
          x2={W - PAD_R}
          y1={yAt(0)}
          y2={yAt(0)}
          stroke="#D9CFC5"
          strokeWidth={1.4}
          strokeDasharray="3 3"
        />
      )}
      {xLabels.map((lb, i) => (
        <text key={`x${i}`} x={xAt(i)} y={H - 7} textAnchor="middle" fontSize={9} fill="#A79E95">
          {lb}
        </text>
      ))}
      {series.map((s, si) => {
        const pts = s.points.map((p) => `${xAt(p.x)},${yAt(p.y)}`).join(" ");
        return (
          <g key={`s${si}`}>
            <polyline
              points={pts}
              fill="none"
              stroke={s.color}
              strokeWidth={2.2}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            {s.points.map((p, i) => (
              <circle
                key={`d${i}`}
                cx={xAt(p.x)}
                cy={yAt(p.y)}
                r={2.6}
                fill="#fff"
                stroke={s.color}
                strokeWidth={1.6}
              />
            ))}
          </g>
        );
      })}
    </svg>
  );
}

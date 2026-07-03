type Series = { color: string; values: number[] };

type Props = {
  axes: string[];
  series: Series[];
};

const SIZE = 250;
const CX = SIZE / 2;
const CY = SIZE / 2 + 4;
const RAD = SIZE / 2 - 42;

export function RadarChart({ axes, series }: Props) {
  const n = axes.length;
  const ang = (k: number) => -Math.PI / 2 + (k * 2 * Math.PI) / n;
  const pt = (k: number, v: number): [number, number] => [
    CX + Math.cos(ang(k)) * RAD * v,
    CY + Math.sin(ang(k)) * RAD * v,
  ];

  const rings = [0.33, 0.66, 1].map((rr, i) => {
    const p = axes.map((_, k) => pt(k, rr).join(",")).join(" ");
    return <polygon key={`r${i}`} points={p} fill="none" stroke="#EDE4DB" strokeWidth={1} />;
  });

  const spokes = axes.map((_, k) => {
    const [x, y] = pt(k, 1);
    return <line key={`sp${k}`} x1={CX} y1={CY} x2={x} y2={y} stroke="#EDE4DB" strokeWidth={1} />;
  });

  const labels = axes.map((a, k) => {
    const [x, y] = pt(k, 1.2);
    const anchor = Math.abs(x - CX) < 6 ? "middle" : x > CX ? "start" : "end";
    return (
      <text key={`l${k}`} x={x} y={y + 3} textAnchor={anchor} fontSize={10} fontWeight={600} fill="#7B726A">
        {a}
      </text>
    );
  });

  const polys = series.map((s, si) => {
    const p = s.values.map((v, k) => pt(k, Math.max(0.02, v)).join(",")).join(" ");
    return (
      <polygon
        key={`p${si}`}
        points={p}
        fill={s.color}
        fillOpacity={0.1}
        stroke={s.color}
        strokeWidth={2}
        strokeLinejoin="round"
      />
    );
  });

  return (
    <svg viewBox={`0 0 ${SIZE} ${SIZE}`} width={250} height={250} style={{ display: "block" }}>
      {rings}
      {spokes}
      {polys}
      {labels}
    </svg>
  );
}

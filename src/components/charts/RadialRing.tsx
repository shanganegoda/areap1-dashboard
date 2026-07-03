type Props = {
  size: number;
  radius: number;
  strokeWidth: number;
  color: string;
  circ: number;
  offset: number;
  center: React.ReactNode;
};

export function RadialRing({ size, radius, strokeWidth, color, circ, offset, center }: Props) {
  const c = size / 2;
  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} style={{ display: "block" }}>
        <circle cx={c} cy={c} r={radius} fill="none" stroke="#F1E8DF" strokeWidth={strokeWidth} />
        <circle
          cx={c}
          cy={c}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${c} ${c})`}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {center}
      </div>
    </div>
  );
}

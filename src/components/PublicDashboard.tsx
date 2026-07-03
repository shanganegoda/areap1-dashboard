import type { ComputedClub, Data } from "../types";
import {
  buildChartSeries,
  buildNotesFeed,
  buildRadarSeries,
  buildRankings,
  countdown,
  fullDate,
  RADAR_AXES,
  TARGET1,
  TARGET2,
} from "../lib/compute";
import { LineChart } from "./charts/LineChart";
import { RadarChart } from "./charts/RadarChart";
import { RadialRing } from "./charts/RadialRing";

const card: React.CSSProperties = {
  background: "#fff",
  border: "1px solid #EEE6DE",
  borderRadius: 16,
  boxShadow: "0 1px 2px rgba(42,37,33,0.04), 0 6px 18px rgba(42,37,33,0.04)",
};

type Props = {
  data: Data;
  clubs: ComputedClub[];
  asOf: Date;
};

export function PublicDashboard({ data, clubs, asOf }: Props) {
  const cd1 = countdown(asOf, TARGET1, "#E8730C", "Mar 2027");
  const cd2 = countdown(asOf, TARGET2, "#C88A3A", "Jun 2027");

  const statOnTrack = clubs.filter((c) => c.status.key === "ok").length;
  const statNeeds = clubs.filter((c) => c.status.key === "warn").length;
  const statRisk = clubs.filter((c) => c.status.key === "risk").length;

  const { xLabels, memSeries, eduSeries, netMin, netMax } = buildChartSeries(data);
  const radarSeries = buildRadarSeries(clubs);
  const rankings = buildRankings(clubs);
  const notesFeed = buildNotesFeed(data);

  return (
    <div style={{ maxWidth: 1240, margin: "0 auto", padding: "26px 24px 60px" }}>
      {/* HEADER + COUNTDOWN */}
      <div style={{ display: "grid", gridTemplateColumns: "1.15fr 1fr", gap: 20, marginBottom: 24 }} className="grid-collapse-1">
        <div style={{ ...card, borderRadius: 20, padding: "26px 28px", boxShadow: "0 1px 2px rgba(42,37,33,0.04), 0 8px 24px rgba(42,37,33,0.05)", display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 7,
              fontSize: 12,
              fontWeight: 600,
              color: "#B36414",
              background: "#FDF0E6",
              padding: "5px 11px",
              borderRadius: 20,
              width: "fit-content",
              letterSpacing: "0.01em",
            }}
          >
            Distinguished Club Program · 2026–2027
          </div>
          <h1 style={{ fontSize: 34, lineHeight: 1.08, fontWeight: 700, letterSpacing: "-0.02em", margin: "14px 0 6px" }}>
            Area&nbsp;P1 Dashboard
          </h1>
          <p style={{ margin: 0, color: "#7B726A", fontSize: 15, maxWidth: "44ch" }}>
            Tracking four clubs toward Distinguished status.{" "}
            <span style={{ color: "#9A9089" }}>Shareable · view-only · as of {fullDate(asOf.toISOString().slice(0, 10))}.</span>
          </p>
          <div style={{ marginTop: "auto", paddingTop: 22, display: "flex", gap: 10, flexWrap: "wrap" }}>
            <StatPill dot="#2E7D46" bg="#EEF6F0" border="#DBEDE1" count={statOnTrack} label="on track" />
            <StatPill dot="#C88A00" bg="#FBF2E1" border="#F0E2C4" count={statNeeds} label="needs attention" />
            <StatPill dot="#C13B3B" bg="#FBEBEB" border="#F1D6D6" count={statRisk} label="at risk" />
          </div>
        </div>

        <div style={{ ...card, padding: "22px 26px" }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: "#9A9089", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 14 }}>
            Countdown to milestones
          </div>
          <div style={{ display: "flex", justifyContent: "space-around", gap: 12 }}>
            <CountdownRing cd={cd1} caption="Personal target" />
            <CountdownRing cd={cd2} caption="Term ends" />
          </div>
        </div>
      </div>

      {/* CLUB OVERVIEW */}
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", margin: "0 2px 12px" }}>
        <h2 style={{ fontSize: 19, fontWeight: 700, letterSpacing: "-0.01em", margin: 0 }}>Club overview</h2>
        <span style={{ fontSize: 13, color: "#9A9089" }}>DCP goals met · membership · status</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 30 }} className="grid-collapse-4">
        {clubs.map((club) => (
          <ClubCard key={club.id} club={club} />
        ))}
      </div>

      {/* LEGEND */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 16, margin: "0 2px 14px" }}>
        {clubs.map((club) => (
          <Legend key={club.id} color={club.color} label={club.short2} />
        ))}
      </div>

      {/* TREND CHARTS */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 30 }} className="grid-collapse-1">
        <div style={{ ...card, padding: "20px 22px" }}>
          <div style={{ fontWeight: 700, fontSize: 15 }}>Membership — net change over time</div>
          <div style={{ fontSize: 12, color: "#9A9089", marginBottom: 10 }}>Members above / below year-start base</div>
          <div style={{ minHeight: 210 }}>
            <LineChart series={memSeries} xLabels={xLabels} yMin={netMin} yMax={netMax} fmt={(v) => (v > 0 ? "+" : "") + Math.round(v)} />
          </div>
        </div>
        <div style={{ ...card, padding: "20px 22px" }}>
          <div style={{ fontWeight: 700, fontSize: 15 }}>Education goals completed over time</div>
          <div style={{ fontSize: 12, color: "#9A9089", marginBottom: 10 }}>Cumulative DCP education goals (of 6)</div>
          <div style={{ minHeight: 210 }}>
            <LineChart series={eduSeries} xLabels={xLabels} yMin={0} yMax={6} />
          </div>
        </div>
      </div>

      {/* DCP GOAL TRACKER */}
      <div style={{ ...card, padding: "22px 24px", marginBottom: 30, overflowX: "auto" }}>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 16 }}>
          <h2 style={{ fontSize: 19, fontWeight: 700, letterSpacing: "-0.01em", margin: 0 }}>DCP goal tracker</h2>
          <span style={{ fontSize: 13, color: "#9A9089" }}>10 goals · Distinguished at 5+</span>
        </div>
        <div style={{ minWidth: 760 }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "minmax(180px,1.4fr) repeat(12,minmax(26px,1fr)) 66px",
              fontSize: 11,
              fontWeight: 700,
              color: "#9A9089",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              paddingBottom: 6,
            }}
          >
            <div style={{ gridColumn: 1 }}></div>
            <div style={{ gridColumn: "2 / span 6", textAlign: "center", color: "#B36414" }}>Education</div>
            <div style={{ gridColumn: "8 / span 2", textAlign: "center", color: "#1F8A8A" }}>Members</div>
            <div style={{ gridColumn: "10 / span 2", textAlign: "center", color: "#B23A48" }}>Training</div>
            <div style={{ gridColumn: "12 / span 2", textAlign: "center", color: "#6B54A6" }}>Admin</div>
            <div style={{ gridColumn: 14 }}></div>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "minmax(180px,1.4fr) repeat(12,minmax(26px,1fr)) 66px",
              fontSize: 12,
              fontWeight: 700,
              color: "#7B726A",
              borderBottom: "1px solid #EEE6DE",
              paddingBottom: 8,
            }}
          >
            <div style={{ gridColumn: 1 }}>Club</div>
            {["1", "2", "3", "4", "5", "6", "7", "8", "9a", "9b", "10a", "10b", "Met"].map((h) => (
              <div key={h} style={{ textAlign: "center" }}>
                {h}
              </div>
            ))}
          </div>
          {clubs.map((club) => (
            <div
              key={club.id}
              style={{
                display: "grid",
                gridTemplateColumns: "minmax(180px,1.4fr) repeat(12,minmax(26px,1fr)) 66px",
                alignItems: "center",
                borderBottom: "1px solid #F5EFE8",
                padding: "11px 0",
              }}
            >
              <div style={{ gridColumn: 1, display: "flex", alignItems: "center", gap: 8, paddingRight: 10 }}>
                <span style={{ width: 10, height: 10, borderRadius: 3, background: club.color, flexShrink: 0 }}></span>
                <span style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.15 }}>{club.name}</span>
              </div>
              {club.goalCells.map((cell, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "center" }}>
                  {cell.met ? (
                    <div
                      style={{
                        width: 18,
                        height: 18,
                        borderRadius: "50%",
                        background: cell.color,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <svg width="10" height="10" viewBox="0 0 10 10">
                        <path d="M2 5.2 L4 7.2 L8 3" fill="none" stroke="#fff" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                  ) : (
                    <div style={{ width: 18, height: 18, borderRadius: "50%", border: "2px solid #E4DACE" }}></div>
                  )}
                </div>
              ))}
              <div style={{ textAlign: "center", fontSize: 15, fontWeight: 700, color: club.status.color }}>{club.goalsMet}</div>
            </div>
          ))}
        </div>
      </div>

      {/* COMPARISON */}
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", margin: "0 2px 12px" }}>
        <h2 style={{ fontSize: 19, fontWeight: 700, letterSpacing: "-0.01em", margin: 0 }}>Comparison at a glance</h2>
        <span style={{ fontSize: 13, color: "#9A9089" }}>Strengths & gaps across all four clubs</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "0.9fr 1.1fr", gap: 16, marginBottom: 30 }} className="grid-collapse-1">
        <div style={{ ...card, padding: "20px 22px" }}>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6 }}>Club profiles</div>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <RadarChart axes={RADAR_AXES} series={radarSeries} />
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "12px 16px", justifyContent: "center", marginTop: 6 }}>
            {clubs.map((club) => (
              <Legend key={club.id} color={club.color} label={club.short2} small />
            ))}
          </div>
        </div>
        <div style={{ ...card, padding: "20px 22px" }}>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 12 }}>Leaders & where help is needed</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {rankings.map((r) => (
              <div key={r.label} style={{ border: "1px solid #F1EAE2", borderRadius: 12, padding: "12px 14px" }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#9A9089", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 8 }}>
                  {r.label}
                </div>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <RankChip tag="STRONGEST" tagColor="#2E7D46" tagBg="#D8EDDF" bg="#EEF6F0" border="#DBEDE1" valColor="#2E7D46" dot={r.leaderColor} name={r.leaderName} val={r.leaderVal} />
                  <RankChip tag="NEEDS HELP" tagColor="#C13B3B" tagBg="#F3DADA" bg="#FBEBEB" border="#F1D6D6" valColor="#C13B3B" dot={r.laggardColor} name={r.laggardName} val={r.laggardVal} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* NOTES FEED */}
      <div style={{ ...card, padding: "22px 24px" }}>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 14 }}>
          <h2 style={{ fontSize: 19, fontWeight: 700, letterSpacing: "-0.01em", margin: 0 }}>Notes & action log</h2>
          <span style={{ fontSize: 13, color: "#9A9089" }}>Recent across all clubs</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          {notesFeed.map((n, i) => (
            <div key={i} style={{ display: "flex", gap: 14, padding: "13px 0", borderBottom: "1px solid #F5EFE8" }}>
              <div style={{ width: 4, borderRadius: 3, background: n.color, flexShrink: 0 }}></div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 3 }}>
                  <span style={{ fontSize: 13, fontWeight: 700 }}>{n.clubName}</span>
                  <span style={{ fontSize: 12, color: "#9A9089" }}>{n.dateLabel}</span>
                </div>
                <div style={{ fontSize: 14, color: "#4A423B", lineHeight: 1.45 }}>{n.text}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatPill({ dot, bg, border, count, label }: { dot: string; bg: string; border: string; count: number; label: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, background: bg, border: `1px solid ${border}`, padding: "8px 13px", borderRadius: 12 }}>
      <span style={{ width: 9, height: 9, borderRadius: "50%", background: dot }}></span>
      <span style={{ fontSize: 14 }}>
        <b style={{ fontSize: 16 }}>{count}</b> {label}
      </span>
    </div>
  );
}

function CountdownRing({ cd, caption }: { cd: ReturnType<typeof countdown>; caption: string }) {
  return (
    <div style={{ textAlign: "center" }}>
      <RadialRing
        size={118}
        radius={52}
        strokeWidth={11}
        color={cd.color}
        circ={cd.circ}
        offset={cd.offset}
        center={
          <>
            <div style={{ fontSize: 30, fontWeight: 700, lineHeight: 1, letterSpacing: "-0.02em" }}>{cd.months}</div>
            <div style={{ fontSize: 11, color: "#9A9089", fontWeight: 600 }}>months left</div>
          </>
        }
      />
      <div style={{ marginTop: 9, fontSize: 13, fontWeight: 700 }}>{caption}</div>
      <div style={{ fontSize: 12, color: "#9A9089" }}>
        {cd.dateLabel} · ~{cd.days} days
      </div>
    </div>
  );
}

function ClubCard({ club }: { club: ComputedClub }) {
  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid #EEE6DE",
        borderTop: `4px solid ${club.color}`,
        borderRadius: 16,
        padding: 18,
        boxShadow: "0 1px 2px rgba(42,37,33,0.04), 0 6px 18px rgba(42,37,33,0.04)",
        display: "flex",
        flexDirection: "column",
        gap: 14,
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8, minHeight: 52 }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 15, lineHeight: 1.2, letterSpacing: "-0.01em" }}>{club.name}</div>
          <div style={{ fontSize: 12, color: "#9A9089", marginTop: 2 }}>{club.short}</div>
        </div>
        <span
          style={{
            flexShrink: 0,
            fontSize: 11,
            fontWeight: 700,
            padding: "4px 9px",
            borderRadius: 20,
            whiteSpace: "nowrap",
            color: club.status.color,
            background: club.status.bg,
          }}
        >
          {club.status.label}
        </span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <RadialRing
          size={64}
          radius={26}
          strokeWidth={7}
          color={club.color}
          circ={club.ringCirc}
          offset={club.ringOffset}
          center={<div style={{ fontSize: 15, fontWeight: 700 }}>{club.goalsMet}</div>}
        />
        <div>
          <div style={{ fontSize: 22, fontWeight: 700, lineHeight: 1 }}>
            {club.goalsMet}
            <span style={{ fontSize: 15, color: "#9A9089", fontWeight: 600 }}>/10</span>
          </div>
          <div style={{ fontSize: 12, color: "#7B726A", marginTop: 3 }}>DCP goals met</div>
          <div style={{ fontSize: 11, color: "#9A9089", marginTop: 1 }}>{club.edGoalsMet}/6 education</div>
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", borderTop: "1px solid #F1EAE2", paddingTop: 12 }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 16, fontWeight: 700 }}>{club.base}</div>
          <div style={{ fontSize: 11, color: "#9A9089" }}>base</div>
        </div>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 16, fontWeight: 700 }}>{club.current}</div>
          <div style={{ fontSize: 11, color: "#9A9089" }}>current</div>
        </div>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: club.trendColor, display: "flex", alignItems: "center", gap: 2, justifyContent: "center" }}>
            <span style={{ fontSize: 11 }}>{club.trendIcon}</span>
            {club.netLabel}
          </div>
          <div style={{ fontSize: 11, color: "#9A9089" }}>net</div>
        </div>
      </div>
    </div>
  );
}

function Legend({ color, label, small }: { color: string; label: string; small?: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: small ? 6 : 7, fontSize: small ? 12 : 13, color: "#5C544C", fontWeight: 600 }}>
      <span style={{ width: small ? 10 : 12, height: small ? 10 : 12, borderRadius: 3, background: color }}></span>
      {label}
    </div>
  );
}

function RankChip({
  tag,
  tagColor,
  tagBg,
  bg,
  border,
  valColor,
  dot,
  name,
  val,
}: {
  tag: string;
  tagColor: string;
  tagBg: string;
  bg: string;
  border: string;
  valColor: string;
  dot: string;
  name: string;
  val: string;
}) {
  return (
    <div
      style={{
        flex: 1,
        minWidth: 140,
        display: "flex",
        alignItems: "center",
        gap: 9,
        background: bg,
        border: `1px solid ${border}`,
        borderRadius: 10,
        padding: "8px 11px",
      }}
    >
      <span style={{ fontSize: 10, fontWeight: 700, color: tagColor, background: tagBg, padding: "2px 6px", borderRadius: 5 }}>{tag}</span>
      <span style={{ width: 9, height: 9, borderRadius: 3, background: dot, flexShrink: 0 }}></span>
      <span style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.15 }}>{name}</span>
      <span style={{ marginLeft: "auto", fontSize: 13, fontWeight: 700, color: valColor }}>{val}</span>
    </div>
  );
}

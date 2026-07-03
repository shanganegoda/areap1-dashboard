import type { Club, ComputedClub, Data, Entry, Status } from "../types";
import { seedData } from "../data/seed";

export const STORAGE_KEY = "areaP1_dcp_v2";
export const YEAR_START = new Date("2026-07-01T00:00:00");
export const TARGET1 = new Date("2027-03-31T00:00:00"); // Personal target
export const TARGET2 = new Date("2027-06-30T00:00:00"); // Term ends

export function sortedEntries(club: Club): Entry[] {
  return [...club.entries].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

export function latestEntry(club: Club): Entry {
  const s = sortedEntries(club);
  return s[s.length - 1];
}

export function monthLabel(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  const m = d.toLocaleString("en-US", { month: "short" });
  const y = d.getFullYear();
  return y !== 2026 ? `${m} '${String(y).slice(2)}` : m;
}

export function fullDate(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export function goalsMetOf(e: Entry): number {
  const ed = e.ed.filter(Boolean).length;
  const g7 = e.mem[0] ? 1 : 0;
  const g8 = e.mem[1] ? 1 : 0;
  const g9 = e.train[0] && e.train[1] ? 1 : 0;
  const g10 = e.admin[0] && e.admin[1] ? 1 : 0;
  return ed + g7 + g8 + g9 + g10;
}

export function statusOf(goalsMet: number, net: number): Status {
  if (goalsMet >= 6 && net >= 0) return { key: "ok", label: "On track", color: "#2E7D46", bg: "#EAF5EE" };
  if (goalsMet <= 2 || net <= -4) return { key: "risk", label: "At risk", color: "#C13B3B", bg: "#FBEBEB" };
  return { key: "warn", label: "Needs attention", color: "#B77400", bg: "#FBF2E1" };
}

export function computeClubs(data: Data): ComputedClub[] {
  return data.clubs.map((club) => {
    const e = latestEntry(club);
    const base = e.base;
    const current = e.members;
    const net = current - base;
    const goalsMet = goalsMetOf(e);
    const edGoalsMet = e.ed.filter(Boolean).length;
    const status = statusOf(goalsMet, net);
    const circ = 2 * Math.PI * 26;

    const cells: { label: string; met: boolean; color: string }[] = [];
    e.ed.forEach((m, i) => cells.push({ label: String(i + 1), met: m, color: "#E8730C" }));
    e.mem.forEach((m, i) => cells.push({ label: String(i + 7), met: m, color: "#1F8A8A" }));
    cells.push({ label: "9a", met: e.train[0], color: "#B23A48" });
    cells.push({ label: "9b", met: e.train[1], color: "#B23A48" });
    cells.push({ label: "10a", met: e.admin[0], color: "#6B54A6" });
    cells.push({ label: "10b", met: e.admin[1], color: "#6B54A6" });

    return {
      id: club.id,
      name: club.name,
      short: club.short,
      short2: club.short2,
      color: club.color,
      base,
      current,
      net,
      netLabel: (net > 0 ? "+" : "") + net,
      trendIcon: net > 0 ? "▲" : net < 0 ? "▼" : "▬",
      trendColor: net > 0 ? "#2E7D46" : net < 0 ? "#C13B3B" : "#9A9089",
      goalsMet,
      edGoalsMet,
      status,
      ringCirc: circ,
      ringOffset: circ * (1 - goalsMet / 10),
      goalCells: cells,
      latestEntry: e,
    };
  });
}

export function countdown(asOf: Date, target: Date, color: string, dateLabel: string) {
  const ms = 86_400_000;
  const total = target.getTime() - YEAR_START.getTime();
  const elapsed = asOf.getTime() - YEAR_START.getTime();
  const pct = Math.max(0, Math.min(1, elapsed / total));
  const days = Math.max(0, Math.round((target.getTime() - asOf.getTime()) / ms));
  const months = Math.max(0, Math.round(days / 30.44));
  const circ = 2 * Math.PI * 52;
  return { color, dateLabel, months, days, circ, offset: circ * (1 - pct) };
}

export type LineSeriesPoint = { x: number; y: number };
export type LineSeries = { color: string; points: LineSeriesPoint[] };

export function buildChartSeries(data: Data) {
  const dateSet = new Set<string>();
  data.clubs.forEach((c) => c.entries.forEach((e) => dateSet.add(e.date)));
  const allDates = [...dateSet].sort();
  const xLabels = allDates.map(monthLabel);

  const memSeries: LineSeries[] = [];
  const eduSeries: LineSeries[] = [];
  let netMin = 0;
  let netMax = 0;

  data.clubs.forEach((club) => {
    const map = new Map(club.entries.map((e) => [e.date, e]));
    const netPts: LineSeriesPoint[] = [];
    const eduPts: LineSeriesPoint[] = [];
    allDates.forEach((d, i) => {
      const e = map.get(d);
      if (!e) return;
      const net = e.members - e.base;
      netMin = Math.min(netMin, net);
      netMax = Math.max(netMax, net);
      netPts.push({ x: i, y: net });
      eduPts.push({ x: i, y: e.ed.filter(Boolean).length });
    });
    memSeries.push({ color: club.color, points: netPts });
    eduSeries.push({ color: club.color, points: eduPts });
  });

  return {
    xLabels,
    memSeries,
    eduSeries,
    netMin: Math.floor(netMin) - 1,
    netMax: Math.ceil(netMax) + 1,
  };
}

export const RADAR_AXES = ["Education", "Members", "New", "Training", "Admin"];

export function buildRadarSeries(clubs: ComputedClub[]) {
  return clubs.map((c) => {
    const e = c.latestEntry;
    const growth = Math.max(0, Math.min(1, (c.net + 6) / 12));
    return {
      color: c.color,
      values: [
        e.ed.filter(Boolean).length / 6,
        growth,
        (Number(e.mem[0]) + Number(e.mem[1])) / 2,
        (Number(e.train[0]) + Number(e.train[1])) / 2,
        (Number(e.admin[0]) + Number(e.admin[1])) / 2,
      ],
    };
  });
}

export type Ranking = {
  label: string;
  leaderName: string;
  leaderColor: string;
  leaderVal: string;
  laggardName: string;
  laggardColor: string;
  laggardVal: string;
};

function mkRank(
  clubs: ComputedClub[],
  label: string,
  valFn: (c: ComputedClub) => number,
  fmt: (v: number) => string
): Ranking {
  const sorted = [...clubs].sort((a, b) => valFn(b) - valFn(a));
  const lead = sorted[0];
  const lag = sorted[sorted.length - 1];
  return {
    label,
    leaderName: lead.short2,
    leaderColor: lead.color,
    leaderVal: fmt(valFn(lead)),
    laggardName: lag.short2,
    laggardColor: lag.color,
    laggardVal: fmt(valFn(lag)),
  };
}

export function buildRankings(clubs: ComputedClub[]): Ranking[] {
  return [
    mkRank(clubs, "Overall DCP goals", (c) => c.goalsMet, (v) => `${v}/10`),
    mkRank(clubs, "Membership growth", (c) => c.net, (v) => (v > 0 ? "+" : "") + v),
    mkRank(clubs, "Education goals", (c) => c.edGoalsMet, (v) => `${v}/6`),
    mkRank(
      clubs,
      "Training & admin",
      (c) =>
        Number(c.latestEntry.train[0]) +
        Number(c.latestEntry.train[1]) +
        Number(c.latestEntry.admin[0]) +
        Number(c.latestEntry.admin[1]),
      (v) => `${v}/4`
    ),
  ];
}

export type NoteFeedItem = {
  date: string;
  dateLabel: string;
  clubName: string;
  color: string;
  text: string;
};

export function buildNotesFeed(data: Data): NoteFeedItem[] {
  const feed: NoteFeedItem[] = [];
  data.clubs.forEach((club) =>
    club.entries.forEach((e) => {
      if (e.note) {
        feed.push({ date: e.date, dateLabel: fullDate(e.date), clubName: club.name, color: club.color, text: e.note });
      }
    })
  );
  feed.sort((a, b) => (a.date < b.date ? 1 : -1));
  return feed;
}

export type FormDraft = {
  date: string;
  base: string;
  members: string;
  ed: boolean[];
  mem: boolean[];
  train: boolean[];
  admin: boolean[];
  note: string;
};

export function newFormFor(data: Data, clubId: string): FormDraft {
  const club = data.clubs.find((c) => c.id === clubId)!;
  const e = latestEntry(club);
  const d = new Date(e.date + "T00:00:00");
  d.setMonth(d.getMonth() + 1);
  return {
    date: d.toISOString().slice(0, 10),
    base: String(e.base),
    members: String(e.members),
    ed: [...e.ed],
    mem: [...e.mem],
    train: [...e.train],
    admin: [...e.admin],
    note: "",
  };
}

export function formFromEntry(e: Entry): FormDraft {
  return {
    date: e.date,
    base: String(e.base),
    members: String(e.members),
    ed: [...e.ed],
    mem: [...e.mem],
    train: [...e.train],
    admin: [...e.admin],
    note: e.note,
  };
}

export function loadData(): Data {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as Data;
  } catch {
    // ignore
  }
  const seed = seedData();
  persistData(seed);
  return seed;
}

export function persistData(data: Data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore
  }
}

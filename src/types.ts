export type Entry = {
  id: string;
  date: string; // ISO "YYYY-MM-DD"
  base: number;
  members: number;
  ed: boolean[]; // length 6 — Education goals 1..6
  mem: boolean[]; // length 2 — Membership goals 7, 8
  train: boolean[]; // length 2 — Training goals 9a, 9b
  admin: boolean[]; // length 2 — Admin goals 10a, 10b
  note: string;
};

export type Club = {
  id: string;
  name: string;
  short: string;
  short2: string;
  color: string;
  entries: Entry[];
};

export type Data = { clubs: Club[] };

export type StatusKey = "ok" | "warn" | "risk";

export type Status = {
  key: StatusKey;
  label: string;
  color: string;
  bg: string;
};

export type ComputedClub = {
  id: string;
  name: string;
  short: string;
  short2: string;
  color: string;
  base: number;
  current: number;
  net: number;
  netLabel: string;
  trendIcon: string;
  trendColor: string;
  goalsMet: number;
  edGoalsMet: number;
  status: Status;
  ringCirc: number;
  ringOffset: number;
  goalCells: { label: string; met: boolean; color: string }[];
  latestEntry: Entry;
};

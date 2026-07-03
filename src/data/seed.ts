import type { Club, Data, Entry } from "../types";

const MONTHS = [
  "2026-07-15",
  "2026-08-15",
  "2026-09-15",
  "2026-10-15",
  "2026-11-15",
  "2026-12-15",
];

type Goals = { mem: [boolean, boolean]; train: [boolean, boolean]; admin: [boolean, boolean] };

function mk(
  id: string,
  base: number,
  members: number[],
  edCounts: number[],
  g: Goals,
  notes: Record<number, string>
): Entry[] {
  return MONTHS.map((date, i) => ({
    id: `${id}-${i}`,
    date,
    base,
    members: members[i],
    ed: [0, 1, 2, 3, 4, 5].map((k) => k < edCounts[i]),
    mem: [...g.mem],
    train: [...g.train],
    admin: [...g.admin],
    note: notes[i] || "",
  }));
}

export function seedData(): Data {
  const clubs: Club[] = [
    {
      id: "bedok",
      name: "Bedok Club",
      short: "Community · Chartered 1998",
      short2: "Bedok",
      color: "#E8730C",
      entries: mk(
        "bedok",
        22,
        [22, 23, 24, 25, 27, 28],
        [1, 1, 2, 3, 4, 5],
        { mem: [true, false], train: [true, true], admin: [true, true] },
        {
          3: "Welcomed 2 new members from the corporate open house.",
          5: "Two members completed Pathways Level 3 — Education Goal 4 achieved. Momentum strong into Q3.",
        }
      ),
    },
    {
      id: "tampines",
      name: "Tampines Changkat Toastmasters",
      short: "Community · Bilingual",
      short2: "Tampines Changkat",
      color: "#1F8A8A",
      entries: mk(
        "tampines",
        18,
        [18, 18, 19, 20, 20, 21],
        [0, 1, 1, 2, 3, 4],
        { mem: [true, false], train: [true, true], admin: [true, false] },
        {
          4: "Officer training round 2 complete — all 7 officers attended.",
          5: "Need one more education goal; targeting a Level 4 completion in January.",
        }
      ),
    },
    {
      id: "pasirisians",
      name: "The Pasirisians Toastmasters Club",
      short: "Community",
      short2: "Pasirisians",
      color: "#B23A48",
      entries: mk(
        "pasirisians",
        15,
        [15, 14, 14, 13, 14, 14],
        [0, 0, 1, 1, 1, 2],
        { mem: [true, false], train: [true, false], admin: [true, true] },
        {
          2: "Completed membership-dues renewal on time — Admin 10a done.",
          5: "Membership flat at 14. Launching a bring-a-guest campaign for January.",
        }
      ),
    },
    {
      id: "ups",
      name: "UPS APAC Toastmasters Club",
      short: "Corporate",
      short2: "UPS APAC",
      color: "#6B54A6",
      entries: mk(
        "ups",
        24,
        [24, 23, 22, 21, 20, 19],
        [0, 0, 0, 1, 1, 1],
        { mem: [false, false], train: [false, false], admin: [true, true] },
        {
          4: "Only 1 education goal met — mentoring pairs assigned to speed up Pathways.",
          5: "Membership down to 19 (base 24). Escalating: club-coaching support requested from Area.",
        }
      ),
    },
  ];
  return { clubs };
}

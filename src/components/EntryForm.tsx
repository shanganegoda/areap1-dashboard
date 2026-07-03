import type { Data } from "../types";
import { fullDate, goalsMetOf, sortedEntries, type FormDraft } from "../lib/compute";

type Toast = { msg: string; ok: boolean } | null;

type Props = {
  data: Data;
  formClub: string;
  form: FormDraft;
  editingId: string | null;
  toast: Toast;
  onSelectClub: (id: string) => void;
  onFormChange: (patch: Partial<FormDraft>) => void;
  onToggleGoal: (group: "ed" | "mem" | "train" | "admin", i: number) => void;
  onSubmit: () => void;
  onCancelEdit: () => void;
  onEditEntry: (id: string) => void;
  onDeleteEntry: (id: string) => void;
  onLock: () => void;
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "10px 12px",
  border: "1.5px solid #E4DACE",
  borderRadius: 10,
  fontSize: 14,
  outline: "none",
  boxSizing: "border-box",
};

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: 12,
  fontWeight: 700,
  color: "#7B726A",
  marginBottom: 5,
};

const chipStyle: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  fontSize: 13,
  fontWeight: 600,
  padding: "7px 12px",
  borderRadius: 9,
  cursor: "pointer",
  border: "1.5px solid #EDE4DB",
  background: "#FCFAF8",
  userSelect: "none",
};

const GOAL_GROUPS: { key: "ed" | "mem" | "train" | "admin"; label: string; color: string; chipLabels: string[] }[] = [
  { key: "ed", label: "Education (Goals 1–6)", color: "#B36414", chipLabels: ["1", "2", "3", "4", "5", "6"] },
  { key: "mem", label: "Membership (Goals 7–8)", color: "#1F8A8A", chipLabels: ["7", "8"] },
  { key: "train", label: "Training (Goal 9)", color: "#B23A48", chipLabels: ["9a", "9b"] },
  { key: "admin", label: "Admin (Goal 10)", color: "#6B54A6", chipLabels: ["10a", "10b"] },
];

export function EntryForm({
  data,
  formClub,
  form,
  editingId,
  toast,
  onSelectClub,
  onFormChange,
  onToggleGoal,
  onSubmit,
  onCancelEdit,
  onEditEntry,
  onDeleteEntry,
  onLock,
}: Props) {
  const club = data.clubs.find((c) => c.id === formClub)!;
  const entries = sortedEntries(club).reverse();

  return (
    <div>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 6 }}>
        <h1 style={{ fontSize: 26, fontWeight: 700, letterSpacing: "-0.02em", margin: 0 }}>Record club progress</h1>
        <button onClick={onLock} style={{ fontSize: 13, color: "#9A9089", background: "none", border: "none", cursor: "pointer", fontWeight: 600 }}>
          Lock ↩
        </button>
      </div>
      <p style={{ margin: "0 0 22px", color: "#7B726A", fontSize: 14 }}>Entries save to this browser and update the public dashboard instantly.</p>

      <div style={{ display: "grid", gridTemplateColumns: "1.15fr 1fr", gap: 20, alignItems: "start" }} className="grid-collapse-1">
        {/* form card */}
        <div style={{ background: "#fff", border: "1px solid #EEE6DE", borderRadius: 16, padding: "22px 24px", boxShadow: "0 1px 2px rgba(42,37,33,0.04), 0 6px 18px rgba(42,37,33,0.04)" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 14, marginBottom: 16 }}>
            <div>
              <label style={labelStyle}>Club</label>
              <select value={formClub} onChange={(e) => onSelectClub(e.target.value)} style={{ ...inputStyle, background: "#fff" }}>
                {data.clubs.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Date</label>
              <input type="date" value={form.date} onChange={(e) => onFormChange({ date: e.target.value })} style={inputStyle} />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 18 }}>
            <div>
              <label style={labelStyle}>Membership base (year start)</label>
              <input type="number" value={form.base} onChange={(e) => onFormChange({ base: e.target.value })} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Members to date</label>
              <input type="number" value={form.members} onChange={(e) => onFormChange({ members: e.target.value })} style={inputStyle} />
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 18 }}>
            {GOAL_GROUPS.map((grp) => (
              <div key={grp.key}>
                <div style={{ fontSize: 12, fontWeight: 700, color: grp.color, marginBottom: 8 }}>{grp.label}</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {form[grp.key].map((checked, i) => (
                    <label key={i} style={chipStyle}>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => onToggleGoal(grp.key, i)}
                        style={{ width: 16, height: 16, accentColor: grp.color, cursor: "pointer" }}
                      />
                      {grp.chipLabels[i]}
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div style={{ marginBottom: 18 }}>
            <label style={labelStyle}>Notes / action log</label>
            <textarea
              value={form.note}
              onChange={(e) => onFormChange({ note: e.target.value })}
              placeholder="What happened, what's next…"
              rows={3}
              style={{ ...inputStyle, resize: "vertical", fontFamily: "inherit" }}
            />
          </div>

          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <button
              onClick={onSubmit}
              style={{
                padding: "11px 22px",
                background: "#E8730C",
                color: "#fff",
                border: "none",
                borderRadius: 11,
                fontSize: 15,
                fontWeight: 700,
                cursor: "pointer",
                boxShadow: "0 4px 12px rgba(232,115,12,0.3)",
              }}
            >
              {editingId ? "Save changes" : "Add entry"}
            </button>
            {editingId && (
              <button
                onClick={onCancelEdit}
                style={{ padding: "11px 18px", background: "#F4ECE4", color: "#5C544C", border: "none", borderRadius: 11, fontSize: 14, fontWeight: 600, cursor: "pointer" }}
              >
                Cancel edit
              </button>
            )}
            {toast && <span style={{ fontSize: 13, fontWeight: 600, color: toast.ok ? "#2E7D46" : "#C13B3B" }}>{toast.msg}</span>}
          </div>
        </div>

        {/* past entries */}
        <div style={{ background: "#fff", border: "1px solid #EEE6DE", borderRadius: 16, padding: "22px 24px", boxShadow: "0 1px 2px rgba(42,37,33,0.04), 0 6px 18px rgba(42,37,33,0.04)" }}>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 2 }}>Past entries — {club.name}</div>
          <div style={{ fontSize: 12, color: "#9A9089", marginBottom: 14 }}>Most recent first · click to edit</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, maxHeight: 560, overflowY: "auto" }}>
            {entries.map((e) => {
              const net = e.members - e.base;
              const netLabel = (net > 0 ? "+" : "") + net + " net";
              const metCount = goalsMetOf(e);
              return (
                <div key={e.id} style={{ border: "1px solid #F1EAE2", borderRadius: 12, padding: "12px 14px" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                    <div style={{ fontSize: 13, fontWeight: 700 }}>{fullDate(e.date)}</div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button
                        onClick={() => onEditEntry(e.id)}
                        style={{ fontSize: 12, fontWeight: 600, color: "#B36414", background: "#FDF0E6", border: "none", padding: "4px 10px", borderRadius: 8, cursor: "pointer" }}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => onDeleteEntry(e.id)}
                        style={{ fontSize: 12, fontWeight: 600, color: "#C13B3B", background: "#FBEBEB", border: "none", padding: "4px 10px", borderRadius: 8, cursor: "pointer" }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 14, marginTop: 7, fontSize: 12, color: "#7B726A" }}>
                    <span>
                      <b style={{ color: "#2A2521" }}>{e.members}</b> members ({netLabel})
                    </span>
                    <span>
                      <b style={{ color: "#2A2521" }}>{metCount}</b>/10 goals
                    </span>
                  </div>
                  {e.note && <div style={{ marginTop: 7, fontSize: 13, color: "#4A423B", lineHeight: 1.4 }}>{e.note}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

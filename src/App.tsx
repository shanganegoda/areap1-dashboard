import { useMemo, useRef, useState } from "react";
import { TopBar } from "./components/TopBar";
import { PublicDashboard } from "./components/PublicDashboard";
import { PasswordGate } from "./components/PasswordGate";
import { EntryForm } from "./components/EntryForm";
import type { Data } from "./types";
import {
  computeClubs,
  formFromEntry,
  loadData,
  newFormFor,
  persistData,
  sortedEntries,
  type FormDraft,
} from "./lib/compute";

// Config — swap for a real auth check / new Date() in production.
const PASSWORD = "areap1";
const REQUIRE_PASSWORD = true;
const AS_OF_DATE = "2026-12-15";

type Toast = { msg: string; ok: boolean } | null;

export default function App() {
  const [view, setView] = useState<"public" | "private">("public");
  const [authed, setAuthed] = useState(false);
  const [data, setData] = useState<Data>(() => loadData());
  const [formClub, setFormClub] = useState("bedok");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setFormState] = useState<FormDraft>(() => newFormFor(data, "bedok"));
  const [toast, setToast] = useState<Toast>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clubs = useMemo(() => computeClubs(data), [data]);
  const asOf = useMemo(() => new Date(AS_OF_DATE + "T12:00:00"), []);

  const flash = (msg: string, ok: boolean) => {
    setToast({ msg, ok });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2800);
  };

  const handleSelectClub = (id: string) => {
    setFormClub(id);
    setEditingId(null);
    setFormState(newFormFor(data, id));
    setToast(null);
  };

  const handleFormChange = (patch: Partial<FormDraft>) => setFormState((f) => ({ ...f, ...patch }));

  const handleToggleGoal = (group: "ed" | "mem" | "train" | "admin", i: number) => {
    setFormState((f) => {
      const arr = [...f[group]];
      arr[i] = !arr[i];
      return { ...f, [group]: arr };
    });
  };

  const handleSubmit = () => {
    const base = parseInt(form.base, 10);
    const members = parseInt(form.members, 10);
    if (isNaN(base) || isNaN(members)) {
      flash("Enter valid membership numbers.", false);
      return;
    }
    if (!form.date) {
      flash("Pick a date.", false);
      return;
    }
    const entry = {
      id: editingId || "e" + Date.now(),
      date: form.date,
      base,
      members,
      ed: [...form.ed],
      mem: [...form.mem],
      train: [...form.train],
      admin: [...form.admin],
      note: form.note.trim(),
    };
    const next: Data = JSON.parse(JSON.stringify(data));
    const club = next.clubs.find((c) => c.id === formClub)!;
    const idx = club.entries.findIndex((x) => x.id === entry.id);
    if (idx >= 0) club.entries[idx] = entry;
    else club.entries.push(entry);
    club.entries = sortedEntries(club);
    persistData(next);
    setData(next);
    setEditingId(null);
    setFormState(newFormFor(next, formClub));
    flash(idx >= 0 ? "Entry updated ✓" : "Entry saved ✓", true);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setFormState(newFormFor(data, formClub));
    setToast(null);
  };

  const handleEditEntry = (id: string) => {
    const club = data.clubs.find((c) => c.id === formClub)!;
    const e = club.entries.find((x) => x.id === id)!;
    setEditingId(id);
    setFormState(formFromEntry(e));
    setToast(null);
  };

  const handleDeleteEntry = (id: string) => {
    const club = data.clubs.find((c) => c.id === formClub)!;
    if (club.entries.length <= 1) {
      flash("Keep at least one entry.", false);
      return;
    }
    const next: Data = JSON.parse(JSON.stringify(data));
    const nextClub = next.clubs.find((c) => c.id === formClub)!;
    nextClub.entries = nextClub.entries.filter((x) => x.id !== id);
    persistData(next);
    setData(next);
    if (editingId === id) {
      setEditingId(null);
      setFormState(newFormFor(next, formClub));
    }
    flash("Entry deleted", true);
  };

  const authedEffective = authed || !REQUIRE_PASSWORD;

  return (
    <div style={{ minHeight: "100vh", background: "#FBF8F5", color: "#2A2521" }}>
      <TopBar view={view} onGoPublic={() => setView("public")} onGoPrivate={() => setView("private")} />

      {view === "public" && <PublicDashboard data={data} clubs={clubs} asOf={asOf} />}

      {view === "private" && (
        <div style={{ maxWidth: 1240, margin: "0 auto", padding: "26px 24px 60px" }}>
          {!authedEffective ? (
            <PasswordGate password={PASSWORD} onUnlock={() => setAuthed(true)} />
          ) : (
            <EntryForm
              data={data}
              formClub={formClub}
              form={form}
              editingId={editingId}
              toast={toast}
              onSelectClub={handleSelectClub}
              onFormChange={handleFormChange}
              onToggleGoal={handleToggleGoal}
              onSubmit={handleSubmit}
              onCancelEdit={handleCancelEdit}
              onEditEntry={handleEditEntry}
              onDeleteEntry={handleDeleteEntry}
              onLock={() => {
                setAuthed(false);
              }}
            />
          )}
        </div>
      )}
    </div>
  );
}

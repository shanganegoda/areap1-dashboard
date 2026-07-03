type Props = {
  view: "public" | "private";
  onGoPublic: () => void;
  onGoPrivate: () => void;
};

export function TopBar({ view, onGoPublic, onGoPrivate }: Props) {
  const tabOn: React.CSSProperties = {
    padding: "7px 16px",
    border: "none",
    borderRadius: "9px",
    fontSize: "13px",
    fontWeight: 600,
    cursor: "pointer",
    background: "#fff",
    color: "#2A2521",
    boxShadow: "0 1px 3px rgba(42,37,33,0.12)",
  };
  const tabOff: React.CSSProperties = {
    ...tabOn,
    background: "transparent",
    color: "#8A8177",
    boxShadow: "none",
  };

  return (
    <div
      style={{
        position: "sticky",
        top: 0,
        zIndex: 50,
        background: "rgba(255,253,251,0.92)",
        backdropFilter: "blur(8px)",
        borderBottom: "1px solid #EEE6DE",
      }}
    >
      <div
        style={{
          maxWidth: 1240,
          margin: "0 auto",
          padding: "12px 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: 9,
              background: "#E8730C",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
              fontWeight: 700,
              fontSize: 15,
              boxShadow: "0 2px 6px rgba(232,115,12,0.35)",
            }}
          >
            P1
          </div>
          <div style={{ fontWeight: 700, fontSize: 15, letterSpacing: "-0.01em" }}>
            Area&nbsp;P1 <span style={{ color: "#9A9089", fontWeight: 500 }}>· Toastmasters</span>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 4, background: "#F4ECE4", padding: 3, borderRadius: 11 }}>
          <button style={view === "public" ? tabOn : tabOff} onClick={onGoPublic}>
            Dashboard
          </button>
          <button style={view === "private" ? tabOn : tabOff} onClick={onGoPrivate}>
            Data entry
          </button>
        </div>
      </div>
    </div>
  );
}

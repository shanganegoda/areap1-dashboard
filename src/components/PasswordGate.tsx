import { useState } from "react";

type Props = {
  password: string;
  onUnlock: () => void;
};

export function PasswordGate({ password, onUnlock }: Props) {
  const [pw, setPw] = useState("");
  const [pwErr, setPwErr] = useState(false);

  const tryUnlock = () => {
    if (pw === password) {
      setPwErr(false);
      onUnlock();
    } else {
      setPwErr(true);
    }
  };

  return (
    <div
      style={{
        maxWidth: 400,
        margin: "60px auto",
        background: "#fff",
        border: "1px solid #EEE6DE",
        borderRadius: 20,
        padding: "34px 30px",
        boxShadow: "0 1px 2px rgba(42,37,33,0.04), 0 12px 32px rgba(42,37,33,0.07)",
        textAlign: "center",
      }}
    >
      <div
        style={{
          width: 52,
          height: 52,
          borderRadius: 15,
          background: "#FDF0E6",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          margin: "0 auto 16px",
        }}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#E8730C" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <rect x="4" y="10" width="16" height="10" rx="2"></rect>
          <path d="M8 10V7a4 4 0 0 1 8 0v3"></path>
        </svg>
      </div>
      <h2 style={{ fontSize: 21, fontWeight: 700, margin: "0 0 6px" }}>Data entry — private</h2>
      <p style={{ margin: "0 0 20px", color: "#7B726A", fontSize: 14 }}>Enter the area password to record club progress.</p>
      <input
        type="password"
        value={pw}
        onChange={(e) => {
          setPw(e.target.value);
          setPwErr(false);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") tryUnlock();
        }}
        placeholder="Password"
        style={{
          width: "100%",
          padding: "12px 14px",
          border: "1.5px solid #E4DACE",
          borderRadius: 11,
          fontSize: 15,
          outline: "none",
          textAlign: "center",
          marginBottom: 10,
          boxSizing: "border-box",
        }}
      />
      {pwErr && <div style={{ color: "#C13B3B", fontSize: 13, fontWeight: 600, marginBottom: 10 }}>Incorrect password. Try again.</div>}
      <button
        onClick={tryUnlock}
        style={{
          width: "100%",
          padding: 12,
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
        Unlock
      </button>
      <div style={{ marginTop: 14, fontSize: 12, color: "#B7ADA3" }}>
        Demo hint: password is <b>{password}</b>
      </div>
    </div>
  );
}

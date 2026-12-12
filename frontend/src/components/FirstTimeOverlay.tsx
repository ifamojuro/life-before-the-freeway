import { useState } from "react";
import { FIRST_VISIT_KEY } from "../lib/util";

export function useFirstVisit() {
  const [show, setShow] = useState(() => {
    try { return !localStorage.getItem(FIRST_VISIT_KEY); } catch { return true; }
  });
  const dismiss = () => {
    try { localStorage.setItem(FIRST_VISIT_KEY, "1"); } catch { /* ignore */ }
    setShow(false);
  };
  return { show, dismiss };
}

type MiniKind = "map" | "chat";

interface Welcome {
  title: string;
  body: string;
  halves: { ic: string; kind: MiniKind; text: string }[];
}

const WELCOME: Record<"desktop" | "mobile", Welcome> = {
  desktop: {
    title: "Two ways to explore",
    body: "This is a living archive of West Oakland before, during, and after the I-980 freeway. Explore it two ways:",
    halves: [
      { ic: "On the left", kind: "map", text: "Click pins to watch stories. Toggle the year to see the neighborhood change." },
      { ic: "On the right", kind: "chat", text: "Ask a question — answers come only from the recorded interviews." },
    ],
  },
  mobile: {
    title: "Two ways to explore",
    body: "A living archive of West Oakland before, during, and after I-980.",
    halves: [
      { ic: "The map", kind: "map", text: "Tap pins to watch stories." },
      { ic: "The sheet", kind: "chat", text: "Ask about a place or memory." },
    ],
  },
};

function Mini({ kind, h }: { kind: MiniKind; h: number }) {
  if (kind === "map")
    return (
      <div className="ft-mini-map" style={{ height: h }}>
        <div className="mg" />
        <span className="mp" style={{ left: "30%", top: "35%" }} /><span className="mp" style={{ left: "58%", top: "52%", background: "var(--gold)" }} /><span className="mp" style={{ left: "72%", top: "28%" }} />
      </div>
    );
  return <div className="ft-mini-chat" style={{ height: h }}><i className="u" /><i className="b" /><i style={{ width: "60%" }} /></div>;
}

export function FirstTimeOverlay({ variant, onDone }: { variant: "desktop" | "mobile"; onDone: () => void }) {
  const s = WELCOME[variant];
  if (variant === "mobile") {
    return (
      <div className="m1-ftov" role="dialog" aria-modal="true" aria-label="Welcome">
        <div className="m1-ftcard">
          <div className="fk">First visit</div>
          <h5>{s.title}</h5>
          <p>{s.body}</p>
          <div className="m1-ftrow">
            {s.halves.map((h) => (
              <div key={h.ic} className="m1-fthalf"><div className="ic">{h.ic}</div><Mini kind={h.kind} h={34} /><small>{h.text}</small></div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button type="button" className="wbtn ghost" style={{ flex: 1 }} onClick={onDone}>Skip</button>
            <button type="button" className="wbtn primary" style={{ flex: 1 }} onClick={onDone}>Start exploring</button>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="ft-overlay" role="dialog" aria-modal="true" aria-label="Welcome">
      <div className="ft-card">
        <div className="fk">First visit</div>
        <h4>{s.title}</h4>
        <p>{s.body}</p>
        <div className="ft-split">
          {s.halves.map((h) => (
            <div key={h.ic} className="ft-half"><div className="ic">{h.ic}</div><Mini kind={h.kind} h={44} /><small>{h.text}</small></div>
          ))}
        </div>
        <div className="ft-foot">
          <div style={{ display: "flex", gap: 8 }}>
            <button type="button" className="wbtn ghost" onClick={onDone}>Skip</button>
            <button type="button" className="wbtn primary" onClick={onDone}>Start exploring</button>
          </div>
        </div>
      </div>
    </div>
  );
}

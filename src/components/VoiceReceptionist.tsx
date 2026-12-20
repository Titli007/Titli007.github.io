"use client";

import { AnimatePresence, motion, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";

type Step =
  | { kind: "user"; text: string }
  | { kind: "agent"; text: string; lang: "EN" | "HI" }
  | { kind: "tool"; call: string; result: string }
  | { kind: "row" };

// A scripted Hinglish call. Names and slots are made up for the demo.
const SCRIPT: Step[] = [
  { kind: "user", text: "Hi, mujhe kal Dr. Mehta ke saath appointment chahiye." },
  { kind: "tool", call: 'check_availability(doctor="Dr. Mehta", date="tomorrow")', result: "10:30 · 12:00 · 16:15" },
  { kind: "agent", lang: "HI", text: "Dr. Mehta kal 10:30, 12 baje aur 4:15 par free hain. Kaunsa time theek rahega?" },
  { kind: "user", text: "4:15 works for me." },
  { kind: "agent", lang: "EN", text: "Just to confirm: Dr. Mehta, tomorrow at 4:15 pm, for Rahul Verma. Shall I book it?" },
  { kind: "user", text: "Haan, book kar do." },
  { kind: "tool", call: 'book_appointment(doctor="Dr. Mehta", slot="16:15")', result: "confirmed · #A-2041" },
  { kind: "agent", lang: "HI", text: "Ho gaya! Aapka appointment kal 4:15 baje confirm hai." },
  { kind: "row" },
];

const STAGES = ["Silero VAD", "Deepgram STT", "GPT-4.1 + tools", "Cartesia TTS"];
// which pipeline stages are busy while each kind of step is happening
const ACTIVE: Record<Step["kind"], number[]> = { user: [0, 1], tool: [2], agent: [3], row: [] };
const STATE: Record<Step["kind"], string> = {
  user: "listening",
  tool: "calling tool",
  agent: "speaking",
  row: "call ended",
};

export default function VoiceReceptionist() {
  const ref = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-80px" });
  const [n, setN] = useState(0); // steps shown
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const timers: number[] = [window.setTimeout(() => setN(0), 0)];
    let t = 700;
    SCRIPT.forEach((s, i) => {
      timers.push(window.setTimeout(() => setN(i + 1), t));
      t += s.kind === "tool" ? 1300 : s.kind === "row" ? 0 : 2300;
    });
    timers.push(window.setTimeout(() => setCycle((c) => c + 1), t + 5000));
    return () => timers.forEach(clearTimeout);
  }, [inView, cycle]);

  useEffect(() => {
    const el = body.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [n]);

  const cur = n > 0 ? SCRIPT[n - 1] : null;
  const busy = cur ? ACTIVE[cur.kind] : [];
  const shown = SCRIPT.slice(0, n).filter((s) => s.kind !== "row");
  const booked = n === SCRIPT.length;
  const speaking = cur?.kind === "user" || cur?.kind === "agent";

  return (
    <div className="vr" ref={ref}>
      <div className="vr-call">
        <div className="vr-top">
          <span className={`vr-orb ${cur?.kind ?? "idle"}`}>
            <span />
          </span>
          <div>
            <p className="vr-name">Namaste Clinic receptionist</p>
            <p className="vr-state">{cur ? STATE[cur.kind] : "connecting…"} · WebRTC</p>
          </div>
          <div className={`vr-bars ${speaking ? "on" : ""} ${cur?.kind === "agent" ? "agent" : ""}`}>
            {Array.from({ length: 5 }, (_, i) => (
              <i key={i} style={{ animationDelay: `${i * 0.12}s` }} />
            ))}
          </div>
        </div>

        <ol className="vr-stages">
          {STAGES.map((s, i) => (
            <li key={s} className={busy.includes(i) ? "on" : ""}>
              {s}
            </li>
          ))}
        </ol>

        <div className="vr-body" ref={body}>
          <AnimatePresence initial={false}>
            {shown.map((s, i) => (
              <motion.div
                key={`${cycle}-${i}`}
                className={`vr-line ${s.kind}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                {s.kind === "tool" ? (
                  <>
                    <code>{s.call}</code>
                    <span className="vr-res">→ {s.result}</span>
                  </>
                ) : (
                  <>
                    <span className="who">
                      {s.kind === "user" ? "Patient" : "Agent"}
                      {s.kind === "agent" && <b className="lang">{s.lang}</b>}
                    </span>
                    <p>{s.text}</p>
                  </>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      <div className="vr-dash">
        <p className="vr-dash-title">Dashboard · Appointments</p>
        <div className="vr-row">
          <span>Priya Nair</span>
          <span>Dr. Rao</span>
          <span>Tue 11:00</span>
          <span className="via">desk</span>
        </div>
        <AnimatePresence>
          {booked && (
            <motion.div
              key={`row-${cycle}`}
              className="vr-row new"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45 }}
            >
              <span>Rahul Verma</span>
              <span>Dr. Mehta</span>
              <span>Tue 16:15</span>
              <span className="via">voice</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <p className="demo-cap">Scripted demo call. The real one runs on LiveKit in the browser.</p>
    </div>
  );
}

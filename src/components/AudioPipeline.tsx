"use client";

import { motion, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";

const TRANSCRIPT =
  "Hi, I'm looking for a 3BHK near Whitefield, budget around 1.2 crore, ideally ready to move.";

const JSON_LINES = [
  "{",
  '  "intent": "property_search",',
  '  "bhk": 3,',
  '  "location": "Whitefield",',
  '  "budget_inr": 12000000,',
  '  "timeline": "ready_to_move"',
  "}",
];

const BARS = Array.from({ length: 44 }, (_, i) => {
  const v = Math.abs(Math.sin(i * 1.7) * 0.6 + Math.sin(i * 0.43) * 0.4);
  return 0.18 + v * 0.82;
});

// phases: 0 listening (transcript types), 1 extracting (json lines), 2 indexed, then loop
export default function AudioPipeline() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-80px" });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const id = window.setInterval(() => setTick((t) => t + 1), 45);
    return () => clearInterval(id);
  }, [inView]);

  // one loop = 260 ticks (~11.7s)
  const t = tick % 260;
  const chars = Math.min(TRANSCRIPT.length, Math.max(0, t - 10));
  const listening = t < 10 + TRANSCRIPT.length;
  const jsonT = t - (14 + TRANSCRIPT.length);
  const lines = jsonT < 0 ? 0 : Math.min(JSON_LINES.length, Math.floor(jsonT / 6) + 1);
  const indexed = lines === JSON_LINES.length && jsonT > JSON_LINES.length * 6 + 10;

  return (
    <div className="audio-card" ref={ref}>
      <div className="audio-head">
        <span>call_0193.wav</span>
        <span className={`stage-tag ${listening ? "on" : ""}`}>
          {listening ? "transcribing" : indexed ? "indexed" : "extracting"}
        </span>
      </div>
      <div className={`wave ${listening && inView ? "playing" : ""}`}>
        {BARS.map((h, i) => (
          <span key={i} style={{ height: `${h * 100}%`, animationDelay: `${(i % 11) * 0.07}s` }} />
        ))}
      </div>
      <p className="transcript">
        {TRANSCRIPT.slice(0, chars)}
        {listening && <span className="caret" />}
      </p>
      <pre className="json">
        {JSON_LINES.slice(0, lines).map((l, i) => (
          <motion.span
            key={i}
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            style={{ display: "block" }}
          >
            {l}
          </motion.span>
        ))}
      </pre>
      <motion.p
        className="indexed"
        animate={{ opacity: indexed ? 1 : 0 }}
        transition={{ duration: 0.4 }}
      >
        ✓ embedded and searchable
      </motion.p>
    </div>
  );
}

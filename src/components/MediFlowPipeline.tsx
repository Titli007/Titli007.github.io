"use client";

import { AnimatePresence, motion, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";

const STAGES = [
  {
    name: "Scan",
    body: "A clinic uploads what it has: scanned discharge summaries, lab reports, PDFs.",
    sample: "discharge_summary.pdf · 3 pages · scanned",
  },
  {
    name: "Vision OCR",
    body: "Google Vision pulls the text out of the scan so the rest of the pipeline has something to work with.",
    sample:
      "DISCHARGE SUMMARY\nDx: Type 2 diabetes mellitus, HTN\nRx: Metformin 500mg BD, Amlodipine 5mg OD\nAdvice: HbA1c review in 3 months",
  },
  {
    name: "Chunk",
    body: "The text is split into chunks small enough to embed and retrieve precisely.",
    sample:
      '[chunk 07] "Rx: Metformin 500mg BD, Amlodipine 5mg OD …"\n[chunk 08] "Advice: HbA1c review in 3 months …"',
  },
  {
    name: "Cohere embed",
    body: "Each chunk becomes a vector, so a question about \"blood sugar\" can find \"HbA1c\" without sharing a word.",
    sample: "chunk 08 → [0.021, -0.114, 0.087, 0.203, -0.046, 0.131, … ]",
  },
  {
    name: "pgvector",
    body: "Vectors live in Postgres with pgvector, so retrieval is one SQL query ordered by vector distance.",
    sample: "SELECT content\nFROM chunks\nORDER BY embedding <=> $1\nLIMIT 5;",
  },
  {
    name: "Gemini",
    body: "Gemini writes the answer from the retrieved chunks, behind a FastAPI endpoint the React app calls.",
    sample:
      "Q: When is the next blood sugar check due?\nA: An HbA1c review is advised three months after discharge.",
  },
];

export default function MediFlowPipeline() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-100px" });
  const [active, setActive] = useState(0);
  const [pinnedAt, setPinnedAt] = useState(0);

  useEffect(() => {
    if (!inView) return;
    // after a click, wait a while before resuming the auto-play
    const wait = pinnedAt ? 9000 : 2800;
    const id = window.setTimeout(() => {
      setActive((a) => (a + 1) % STAGES.length);
      setPinnedAt(0);
    }, wait);
    return () => clearTimeout(id);
  }, [inView, active, pinnedAt]);

  const s = STAGES[active];

  return (
    <div className="pipe-wrap" ref={ref}>
      <div className="pipe">
        <div className="pipe-track">
          <motion.span
            className="pipe-fill"
            animate={{ scaleX: (active + 0.5) / STAGES.length }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
        {STAGES.map((st, i) => (
          <button
            key={st.name}
            className={`stage ${i === active ? "on" : ""} ${i < active ? "past" : ""}`}
            onClick={() => {
              setActive(i);
              setPinnedAt(Date.now());
            }}
          >
            <span className="st-dot" />
            <span className="st-n">0{i + 1}</span>
            {st.name}
          </button>
        ))}
      </div>
      <div className="pipe-panel">
        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="pp-inner"
          >
            <p className="pp-body">
              <b>{s.name}.</b> {s.body}
            </p>
            <pre className="pp-sample">{s.sample}</pre>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { CHUNK_COUNT, search, type Result } from "@/lib/retriever";
import Reveal, { SectionHead } from "./Reveal";

const suggestions: [string, string][] = [
  ["voice agents", "Have you built a voice agent?"],
  ["payments", "Have you worked with payments?"],
  ["RAG experience", "What RAG work have you done?"],
  ["shipping mobile apps", "Have you shipped mobile apps to the Play Store?"],
  ["audio", "Have you processed audio?"],
  ["multi-tenant", "Have you built multi-tenant systems?"],
  ["education", "Where did you study?"],
];

const STEPS = ["tokenize", "expand synonyms", `score ${CHUNK_COUNT} chunks`, "top 3", "compose"];

export default function AskPortfolio() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [step, setStep] = useState(-1);
  const [typed, setTyped] = useState(0);
  const [runId, setRunId] = useState(0);
  const timers = useRef<number[]>([]);

  const run = (q: string) => {
    if (!q.trim()) return;
    setInput(q);
    setResult(search(q));
    setStep(0);
    setTyped(0);
    setRunId((n) => n + 1);
  };

  // walk through the pipeline steps, then type the answer out
  useEffect(() => {
    if (!result) return;
    timers.current.forEach(clearTimeout);
    timers.current = [];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const gap = reduce ? 0 : 260;
    for (let i = 1; i <= STEPS.length; i++)
      timers.current.push(window.setTimeout(() => setStep(i), gap * i));
    const begin = gap * STEPS.length;
    const total = result.answer.length;
    if (reduce) timers.current.push(window.setTimeout(() => setTyped(total), 0));
    else
      timers.current.push(
        window.setTimeout(() => {
          const id = window.setInterval(() => {
            setTyped((n) => {
              if (n >= total) {
                clearInterval(id);
                return n;
              }
              return n + 2;
            });
          }, 14);
          timers.current.push(id);
        }, begin),
      );
    return () => timers.current.forEach((t) => (clearTimeout(t), clearInterval(t)));
  }, [runId, result]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    run(input);
  };

  const top = result?.hits[0]?.score ?? 1;

  return (
    <section className="ask" id="ask">
      <div className="wrap">
        <SectionHead
          num="01"
          title="Ask my portfolio"
          sub="A small retriever over everything on this page. Ask it what an interviewer would."
        />

        <Reveal>
          <form className="ask-box" onSubmit={onSubmit} autoComplete="off">
            <span className="prompt">›</span>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Have you worked with payments?"
              aria-label="Ask a question"
            />
            <button type="submit">Search</button>
          </form>
          <div className="chips">
            {suggestions.map(([label, q]) => (
              <button key={label} onClick={() => run(q)}>
                {label}
              </button>
            ))}
          </div>
        </Reveal>

        <AnimatePresence mode="wait">
          {result && (
            <motion.div
              key={runId}
              className="ask-out"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
            >
              <ol className="steps">
                {STEPS.map((s, i) => (
                  <li key={s} className={step > i ? "done" : step === i ? "active" : ""}>
                    {s}
                  </li>
                ))}
                <li className={`ms ${step >= STEPS.length ? "done" : ""}`}>
                  {result.ms < 0.01 ? "< 0.01" : result.ms.toFixed(2)} ms
                </li>
              </ol>

              <div className="tokens">
                {result.tokens.map((t) => (
                  <span key={t} className="tok">
                    {t}
                  </span>
                ))}
                {result.expanded.map((t) => (
                  <span key={t} className="tok syn">
                    +{t}
                  </span>
                ))}
              </div>

              <div className="ask-grid">
                <div>
                  <p className="col-label">Retrieved</p>
                  <ul className="hits">
                    {result.hits.length === 0 && <li className="empty">no chunks above zero</li>}
                    {result.hits.map((h, i) => (
                      <motion.li
                        key={h.chunk.id}
                        initial={{ opacity: 0, x: -12 }}
                        animate={step >= 3 ? { opacity: 1, x: 0 } : { opacity: 0, x: -12 }}
                        transition={{ delay: i * 0.08 }}
                      >
                        <div className="hit-top">
                          <span className="src">{h.chunk.source}</span>
                          <span className="score">{h.score.toFixed(2)}</span>
                        </div>
                        <div className="bar">
                          <motion.span
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: step >= 3 ? h.score / top : 0 }}
                            transition={{ duration: 0.6, delay: i * 0.08 }}
                          />
                        </div>
                        <p>{h.chunk.text}</p>
                      </motion.li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="col-label">Answer</p>
                  <p className="answer">
                    {result.answer.slice(0, typed)}
                    {typed < result.answer.length && step >= STEPS.length && (
                      <span className="caret" />
                    )}
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <p className="fine">
          Runs in your browser: keyword scoring with IDF weights and a synonym table, no API calls. In
          production I&apos;d use embeddings, but a portfolio doesn&apos;t need a vector database.
        </p>
      </div>
    </section>
  );
}

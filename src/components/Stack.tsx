"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { stack } from "@/data/portfolio";
import Reveal, { SectionHead } from "./Reveal";

export default function Stack() {
  const [hover, setHover] = useState<{ name: string; used: string } | null>(null);

  return (
    <section className="stack" id="stack">
      <div className="wrap">
        <SectionHead num="04" title="Stack" sub="Hover or tap a tool to see where I used it." />
        <Reveal className="stack-grid">
          {stack.map((g) => (
            <div className="sg" key={g.group}>
              <p className="sg-name">{g.group}</p>
              <div className="sg-items">
                {g.items.map((it) => (
                  <button
                    key={it.name}
                    className={hover?.name === it.name ? "on" : ""}
                    onMouseEnter={() => setHover(it)}
                    onFocus={() => setHover(it)}
                    onClick={() => setHover(it)}
                  >
                    {it.name}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </Reveal>
        <div className="used">
          <span className="used-k">{hover ? hover.name : "used at"}</span>
          <AnimatePresence mode="wait">
            <motion.span
              key={hover?.name ?? "none"}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="used-v"
            >
              {hover ? hover.used : "pick a tool above"}
            </motion.span>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

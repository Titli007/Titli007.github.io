"use client";

import { motion } from "motion/react";
import EmbeddingSpace from "./EmbeddingSpace";

const ease = [0.22, 1, 0.36, 1] as const;

function Letters({ word, start }: { word: string; start: number }) {
  return (
    <span className="word">
      {word.split("").map((ch, i) => (
        <motion.span
          key={i}
          className="letter"
          initial={{ y: "110%" }}
          animate={{ y: 0 }}
          transition={{ duration: 0.9, delay: start + i * 0.045, ease }}
        >
          {ch}
        </motion.span>
      ))}
    </span>
  );
}

export default function Hero() {
  return (
    <section className="hero" id="top">
      <EmbeddingSpace />
      <div className="hero-copy">
        <motion.p
          className="eyebrow"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1, duration: 0.6 }}
        >
          Full stack developer · Mobile &amp; AI engineer · Bengaluru
        </motion.p>
        <h1>
          <Letters word="Ananya" start={0.15} />
          <Letters word="Ray" start={0.45} />
        </h1>
        <motion.p
          className="hero-lede"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.8, ease }}
        >
          I build mobile apps, voice agents and the retrieval systems behind them: RAG, semantic search, and
          pipelines that turn audio and scanned documents into data you can actually query.
        </motion.p>
        <motion.div
          className="hero-cta"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.05, duration: 0.8, ease }}
        >
          <a className="btn" href="#work">
            See the work
          </a>
          <a className="btn ghost" href="#ask">
            Ask my portfolio →
          </a>
        </motion.div>
      </div>
      <motion.p
        className="hero-hint"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6, duration: 1 }}
      >
        <span className="ring" />
        This is an embedding space. Your cursor is the query; the lines go to its nearest neighbours.
      </motion.p>
      <a className="scroll-cue" href="#about" aria-label="Scroll down">
        <span />
      </a>
    </section>
  );
}

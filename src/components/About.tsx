"use client";

import { animate, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import Reveal from "./Reveal";

function Counter({ to, from = 0 }: { to: number; from?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const [val, setVal] = useState(from);

  useEffect(() => {
    if (!inView) return;
    const c = animate(from, to, {
      duration: 1.6,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setVal(Math.round(v)),
    });
    return () => c.stop();
  }, [inView, from, to]);

  return (
    <span ref={ref} className="num">
      {val}
    </span>
  );
}

export default function About() {
  return (
    <section className="about" id="about">
      <div className="wrap">
        <Reveal>
          <p className="statement">
            I like the unglamorous middle of AI products: the <em>OCR</em> that has to read a
            blurry scan, the <em>webhook</em> that fires when a subscription renews, the{" "}
            <em>chunk</em> that should have been retrieved and wasn&apos;t.
          </p>
        </Reveal>
        <div className="stats">
          <Reveal className="stat" delay={0}>
            <Counter to={3} />
            <span className="cap">production React Native apps I&apos;ve shipped to</span>
          </Reveal>
          <Reveal className="stat" delay={0.1}>
            <Counter to={2} />
            <span className="cap">RAG platforms built end to end</span>
          </Reveal>
          <Reveal className="stat" delay={0.2}>
            <Counter from={2000} to={2024} />
            <span className="cap">shipping to real users since</span>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

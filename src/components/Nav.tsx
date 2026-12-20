"use client";

import { motion, useScroll, useSpring } from "motion/react";
import { profile } from "@/data/portfolio";

const links = [
  ["Ask", "#ask"],
  ["Work", "#work"],
  ["Projects", "#projects"],
  ["Stack", "#stack"],
  ["Contact", "#contact"],
];

export default function Nav() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });

  return (
    <>
      <motion.div className="progress" style={{ scaleX }} />
      <header className="nav">
        <a className="mark" href="#top">
          Ananya Ray
        </a>
        <nav>
          {links.map(([label, href]) => (
            <a key={href} href={href}>
              {label}
            </a>
          ))}
        </nav>
        <a className="nav-cv" href={profile.resume} target="_blank">
          Résumé
        </a>
      </header>
    </>
  );
}

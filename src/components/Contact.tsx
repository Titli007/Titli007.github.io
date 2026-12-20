"use client";

import { useState } from "react";
import { profile } from "@/data/portfolio";
import Reveal from "./Reveal";

export default function Contact() {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  return (
    <section className="contact" id="contact">
      <div className="wrap">
        <Reveal>
          <p className="eyebrow">Open to full stack and AI engineering roles</p>
        </Reveal>
        <Reveal delay={0.05}>
          <h2 className="big">
            Let&apos;s <em>talk.</em>
          </h2>
        </Reveal>
        <Reveal delay={0.1}>
          <button className="email" onClick={copy}>
            {profile.email}
            <span className="copy">{copied ? "copied ✓" : "click to copy"}</span>
          </button>
        </Reveal>
        <Reveal delay={0.15}>
          <ul className="contact-links">
            <li>
              <a href={`mailto:${profile.email}`}>Email</a>
            </li>
            <li>
              <a href={profile.phoneHref}>{profile.phone}</a>
            </li>
            <li>
              <a href={profile.github} target="_blank" rel="noopener">
                GitHub
              </a>
            </li>
            <li>
              <a href={profile.resume} target="_blank">
                Résumé (PDF)
              </a>
            </li>
          </ul>
        </Reveal>
      </div>
      <footer>
        <span>Ananya Ray · 2026</span>
        <span>Next.js, TypeScript, Motion and one canvas</span>
      </footer>
    </section>
  );
}

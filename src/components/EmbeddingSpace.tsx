"use client";

import { useEffect, useRef } from "react";

// A toy 2-D "embedding space": skills and concepts clustered by topic.
// The pointer acts as a query vector; the nearest labelled points light up.

const CLUSTERS: { name: string; u: number; v: number; words: string[] }[] = [
  {
    name: "mobile",
    u: 0.22,
    v: 0.18,
    words: ["React Native", "Expo", "EAS", "Play Console", "Android", "iOS", "OAuth", "Firebase"],
  },
  {
    name: "backend",
    u: 0.78,
    v: 0.24,
    words: ["FastAPI", "LiveKit", "WebRTC", "PostgreSQL", "Node.js", "Redis", "WebSockets", "Pub/Sub", "Stripe"],
  },
  {
    name: "retrieval",
    u: 0.5,
    v: 0.55,
    words: ["RAG", "pgvector", "embeddings", "semantic search", "LangChain", "context", "tenants"],
  },
  {
    name: "models",
    u: 0.85,
    v: 0.8,
    words: ["GPT-4.1", "Gemini", "tool calling", "voice agents", "Cohere", "Ollama", "intent routing"],
  },
  {
    name: "unstructured data",
    u: 0.17,
    v: 0.8,
    words: ["OCR", "speech-to-text", "audio", "transcripts", "clinical docs", "Google Vision"],
  },
];

type P = {
  u: number;
  v: number;
  label?: string;
  wi: number; // word index inside its cluster
  cluster: number;
  phase: number;
  speed: number;
  ox: number;
  oy: number;
  hx: number;
  hy: number;
  x: number;
  y: number;
};

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const INK = "27,26,23";
const ACCENT = "226,72,43";
const K = 5;

export default function EmbeddingSpace() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // canvas can't read CSS variables, so resolve the next/font family name once
    const MONO =
      getComputedStyle(document.documentElement).getPropertyValue("--font-mono").trim() ||
      "ui-monospace, monospace";
    const rand = rng(7);
    const gauss = () => (rand() + rand() + rand() - 1.5) / 1.5;

    const pts: P[] = [];
    CLUSTERS.forEach((c, ci) => {
      const mk = (label?: string, spread = 0.13, wi = 99): P => ({
        u: c.u + gauss() * spread,
        v: c.v + gauss() * spread * 1.1,
        label,
        wi,
        cluster: ci,
        phase: rand() * Math.PI * 2,
        speed: 0.3 + rand() * 0.5,
        ox: 0,
        oy: 0,
        hx: 0,
        hy: 0,
        x: 0,
        y: 0,
      });
      c.words.forEach((w, i) => pts.push(mk(w, 0.13, i)));
      for (let i = 0; i < 14; i++) pts.push(mk(undefined, 0.15));
    });

    let w = 0,
      h = 0,
      rx = 0,
      ry = 0,
      rw = 0,
      rh = 0,
      dpr = 1,
      narrow = false;

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = r.width;
      h = r.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      narrow = w < 900;
      if (w >= 900) {
        rx = w * 0.46;
        rw = w * 0.5;
        ry = h * 0.14;
        rh = h * 0.72;
      } else {
        rx = w * 0.08;
        rw = w * 0.84;
        ry = h * 0.13;
        rh = h * 0.24;
      }
      relax();
    };

    const isL = (p: P) => !!p.label && (!narrow || p.wi < 3);

    // Spread labelled points so their text never overlaps (simple box relaxation).
    let clusterPos: { x: number; y: number }[] = [];
    function relax() {
      ctx!.font = `400 11px ${MONO}`;
      const L = pts.filter(isL);
      const bw = L.map((p) => ctx!.measureText(p.label!).width + 46);
      const maxY = w >= 900 ? h - 40 : h * 0.33;
      for (const p of pts) {
        p.hx = rx + p.u * rw;
        p.hy = ry + p.v * rh;
      }
      for (let it = 0; it < 200; it++) {
        let moved = false;
        for (let i = 0; i < L.length; i++)
          for (let j = i + 1; j < L.length; j++) {
            const a = L[i],
              b = L[j];
            const ox = Math.min(a.hx + bw[i], b.hx + bw[j]) - Math.max(a.hx - 6, b.hx - 6);
            const oy = 24 - Math.abs(a.hy - b.hy);
            if (ox > 0 && oy > 0) {
              moved = true;
              if (oy < ox) {
                const s = ((a.hy <= b.hy ? -1 : 1) * oy) / 2;
                a.hy += s;
                b.hy -= s;
              } else {
                const s = ((a.hx <= b.hx ? -1 : 1) * ox) / 2;
                a.hx += s;
                b.hx -= s;
              }
            }
          }
        L.forEach((p, i) => {
          p.hx = Math.min(Math.max(p.hx, 10), w - bw[i]);
          p.hy = Math.min(Math.max(p.hy, 96), maxY);
        });
        if (!moved) break;
      }
      clusterPos = CLUSTERS.map((_, ci) => {
        const mine = L.filter((p) => p.cluster === ci);
        const x = mine.reduce((s, p) => s + p.hx, 0) / mine.length + 24;
        const y = Math.min(...mine.map((p) => p.hy)) - 26;
        return { x, y: Math.max(y, 84) };
      });
    }
    resize();
    window.addEventListener("resize", resize);

    const q = { x: rx + rw / 2, y: ry + rh / 2 };
    let mouse = { x: 0, y: 0, at: -1e9 };
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      if (x >= 0 && y >= 0 && x <= r.width && y <= r.height) mouse = { x, y, at: performance.now() };
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);

    let raf = 0;
    const start = performance.now();

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      const t = reduce ? 0 : (now - start) / 1000;

      // query target: pointer if recently active, otherwise an autopilot path
      let tx: number, ty: number;
      if (now - mouse.at < 2500) {
        tx = mouse.x;
        ty = mouse.y;
      } else {
        tx = rx + rw * (0.5 + 0.36 * Math.sin(t * 0.23));
        ty = ry + rh * (0.5 + 0.36 * Math.sin(t * 0.31 + 1.2));
      }
      q.x += (tx - q.x) * 0.08;
      q.y += (ty - q.y) * 0.08;

      for (const p of pts) {
        p.x = p.hx + Math.sin(t * p.speed + p.phase) * 5 + p.ox;
        p.y = p.hy + Math.cos(t * p.speed * 0.8 + p.phase) * 5 + p.oy;
      }

      const labelled = pts.filter(isL);
      const ranked = labelled
        .map((p) => ({ p, d: Math.hypot(p.x - q.x, p.y - q.y) }))
        .sort((a, b) => a.d - b.d);
      const near = ranked.slice(0, narrow ? 3 : K);
      const nearSet = new Set(near.map((n) => n.p));

      // neighbours lean toward the query
      for (const p of labelled) {
        const i = near.findIndex((n) => n.p === p);
        const pull = i >= 0 ? 0.05 * (1 - i / K) : 0;
        p.ox += ((q.x - p.x) * pull - p.ox) * 0.08;
        p.oy += ((q.y - p.y) * pull - p.oy) * 0.08;
      }

      ctx.clearRect(0, 0, w, h);

      // cluster names
      ctx.font = `500 10px ${MONO}`;
      ctx.textAlign = "center";
      if (!narrow) CLUSTERS.forEach((c, ci) => {
        ctx.fillStyle = `rgba(${INK},0.28)`;
        ctx.fillText(c.name.toUpperCase(), clusterPos[ci].x, clusterPos[ci].y);
      });

      // neighbour lines
      const maxD = Math.max(1, near[near.length - 1]?.d ?? 1);
      near.forEach((n, i) => {
        ctx.strokeStyle = `rgba(${ACCENT},${0.75 - i * 0.12})`;
        ctx.lineWidth = 1;
        ctx.setLineDash(i === 0 ? [] : [3, 4]);
        ctx.beginPath();
        ctx.moveTo(q.x, q.y);
        ctx.lineTo(n.p.x, n.p.y);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      // points
      for (const p of pts) {
        const hot = nearSet.has(p);
        ctx.fillStyle = hot ? `rgba(${ACCENT},1)` : `rgba(${INK},${p.label ? 0.55 : 0.18})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, hot ? 3.2 : p.label ? 2.2 : 1.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // labels
      ctx.textAlign = "left";
      for (const p of labelled) {
        const idx = near.findIndex((n) => n.p === p);
        if (idx >= 0) {
          ctx.font = `500 12.5px ${MONO}`;
          ctx.fillStyle = `rgba(${INK},1)`;
          ctx.fillText(p.label!, p.x + 8, p.y + 4);
          const sim = (0.94 - (near[idx].d / maxD) * 0.3).toFixed(2);
          const lw = ctx.measureText(p.label!).width;
          ctx.font = `400 10px ${MONO}`;
          ctx.fillStyle = `rgba(${ACCENT},0.9)`;
          ctx.fillText(sim, p.x + 14 + lw, p.y + 4);
        } else if (!narrow) {
          ctx.font = `400 11px ${MONO}`;
          ctx.fillStyle = `rgba(${INK},0.3)`;
          ctx.fillText(p.label!, p.x + 7, p.y + 4);
        }
      }

      // query marker
      const pulse = reduce ? 0 : (Math.sin(now / 400) + 1) / 2;
      ctx.strokeStyle = `rgba(${ACCENT},${0.25 + 0.25 * (1 - pulse)})`;
      ctx.beginPath();
      ctx.arc(q.x, q.y, 10 + pulse * 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = `rgba(${ACCENT},1)`;
      ctx.beginPath();
      ctx.arc(q.x, q.y, 4.5, 0, Math.PI * 2);
      ctx.fill();

      const top = near[0];
      if (top) {
        ctx.font = `500 10px ${MONO}`;
        ctx.fillStyle = `rgba(${ACCENT},1)`;
        const qt = `query → ${CLUSTERS[top.p.cluster].name}`;
        const qw = ctx.measureText(qt).width;
        ctx.textAlign = q.x + 14 + qw > w - 8 ? "right" : "left";
        ctx.fillText(qt, ctx.textAlign === "right" ? q.x - 14 : q.x + 14, q.y - 12);
      }
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      io.disconnect();
    };
  }, []);

  return <canvas ref={ref} className="space" aria-hidden="true" />;
}

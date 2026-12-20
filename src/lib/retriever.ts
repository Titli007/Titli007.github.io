import { chunks, synonyms, type Chunk } from "@/data/portfolio";

const STOP = new Set(
  "a an and any are about at be been can could did do does done ever for from had has have how i if in is it its me my of on or so tell than that the their them there these this to us use used using was we were what when where which who why will with work worked worke you your yes no".split(
    " ",
  ),
);

function stem(t: string): string {
  if (t.length > 4 && t.endsWith("ies")) return t.slice(0, -3) + "y";
  if (t.length > 3 && t.endsWith("s") && !t.endsWith("ss")) return t.slice(0, -1);
  return t;
}

export function tokenize(s: string): string[] {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9\s/-]/g, " ")
    .split(/[\s/-]+/)
    .map(stem)
    .filter((t) => t.length > 1 && !STOP.has(t));
}

// Build the index once.
const docs = chunks.map((c) => ({
  chunk: c,
  terms: new Set(tokenize(`${c.text} ${c.keywords} ${c.source}`)),
}));
const df = new Map<string, number>();
for (const d of docs) for (const t of d.terms) df.set(t, (df.get(t) ?? 0) + 1);
const idf = (t: string) => Math.log(1 + docs.length / (df.get(t) ?? docs.length));

export type Hit = { chunk: Chunk; score: number; matched: string[] };
export type Result = {
  tokens: string[];
  expanded: string[];
  hits: Hit[];
  answer: string;
  ms: number;
};

export const CHUNK_COUNT = docs.length;

export function search(query: string): Result {
  const t0 = performance.now();
  const tokens = [...new Set(tokenize(query))];
  const weights = new Map<string, number>();
  for (const t of tokens) weights.set(t, 1);
  for (const t of tokens)
    for (const s of synonyms[t] ?? [])
      for (const st of tokenize(s)) if (!weights.has(st)) weights.set(st, 0.6);

  const hits: Hit[] = docs
    .map((d) => {
      let score = 0;
      const matched: string[] = [];
      for (const [term, w] of weights)
        if (d.terms.has(term)) {
          score += idf(term) * w;
          matched.push(term);
        }
      return { chunk: d.chunk, score, matched };
    })
    .filter((h) => h.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  let answer =
    "Nothing on this page matches that well. Try asking about payments, RAG, mobile releases or audio, or just email me and ask directly.";
  if (hits.length) {
    answer = hits[0].chunk.say;
    if (hits[1] && hits[1].score >= hits[0].score * 0.5) answer += " " + hits[1].chunk.say;
  }

  return {
    tokens,
    expanded: [...weights.keys()].filter((t) => !tokens.includes(t)),
    hits,
    answer,
    ms: performance.now() - t0,
  };
}

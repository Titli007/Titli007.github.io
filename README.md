# Ananya Ray: portfolio

Personal portfolio built with Next.js (App Router), TypeScript and Motion.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

## Where things live

| What | File |
| --- | --- |
| All text content, stack, "Ask" knowledge base | `src/data/portfolio.ts` |
| Keyword retriever behind "Ask my portfolio" | `src/lib/retriever.ts` |
| Hero embedding-space canvas | `src/components/EmbeddingSpace.tsx` |
| NameDrop subscription phone demo | `src/components/SubscriptionPhone.tsx` |
| Full Circle audio → JSON demo | `src/components/AudioPipeline.tsx` |
| MediFlow pipeline explorer | `src/components/MediFlowPipeline.tsx` |
| CustomerQuick multi-tenant chat | `src/components/TenantChat.tsx` |
| Styles | `src/app/globals.css` |
| Résumé PDF | `public/Ananya_Ray_Resume.pdf` |

Project links marked `TODO` in `src/components/Projects.tsx` still need the real URLs.

## Deploy

Push to GitHub, then import the repo on [vercel.com](https://vercel.com). No settings needed.

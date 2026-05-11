# DocsChat — Mini RAG Demo

## Live demo

https://upwork-demo-8-ai-engineer-llm-rag-conversational-dtjmu8jkt.vercel.app


A tight Retrieval-Augmented Generation chat over a small, seeded knowledge base — built to prove the end-to-end RAG pattern on Vercel in an afternoon.

## What this demonstrates

- Ingesting a handful of Markdown docs (the seeded "Acme Cloud" product docs under `data/docs/`)
- Splitting them into chunks and computing in-memory embeddings at cold start
- Retrieving the top-k chunks for a user query via cosine similarity
- Streaming an answer that cites retrieved chunks inline as `[1]`, `[2]`, …
- Clicking any citation reveals the exact source chunk in a side panel
- Refusing to answer ("I don't know based on the provided docs") when the query has no relevant retrieval signal

The demo is fully self-contained: no external API keys are required at runtime. The embedding function is a tiny, deterministic TF-based vectorizer that's good enough for a 4-doc demo and keeps the deploy reproducible. The streaming "LLM" is a template grounded in the retrieved chunks — swapping in OpenAI / Claude via the Vercel AI SDK is a localized change in `lib/answer.ts` and `app/api/chat/route.ts`.

## Run locally

Prereqs: Node 20+, pnpm.

```bash
pnpm install
pnpm dev
```

Open <http://localhost:3000> and try a sample question chip.

## Run the tests

The Playwright behavioral tests under `tests/` cover every acceptance criterion from the PRD.

```bash
pnpm exec playwright install chromium
pnpm test
```

## Swap the seeded docs

1. Drop your own `.md` files into `data/docs/`. Each file's first `# Heading` becomes the chunk's `docTitle`. Files are split into ~600-character paragraph chunks at cold start; nothing else needs to change.
2. Restart the dev server (or redeploy on Vercel) — chunks and embeddings are rebuilt automatically.
3. Update the `SAMPLE_QUESTIONS` array in `app/page.tsx` so the one-click chips reflect your new corpus.

## Deploy

```bash
vercel
```

Live URL: _replace this line with the deployed URL_.

## File map

- `app/page.tsx` — single-page chat UI with sample question chips and the citation side panel
- `app/api/chat/route.ts` — Node-runtime streaming endpoint that retrieves chunks and streams the grounded answer as NDJSON
- `lib/embed.ts` — tokenizer + TF vectorizer + cosine similarity
- `lib/index-store.ts` — reads `data/docs/*.md`, chunks them, and caches the index in memory
- `lib/answer.ts` — composes the grounded answer from the top-k retrieved chunks
- `data/docs/*.md` — the seeded knowledge base (Acme Cloud overview, pricing, security, integrations)
- `tests/*.spec.ts` — Playwright tests, one per PRD acceptance criterion

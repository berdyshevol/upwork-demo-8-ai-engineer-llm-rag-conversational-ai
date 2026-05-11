import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { vectorize, cosine, type SparseVec } from "./embed";
import type { Chunk, ScoredChunk } from "./types";

type IndexedChunk = Chunk & { vec: SparseVec };

let cached: IndexedChunk[] | null = null;

function chunkText(text: string): string[] {
  // Split by blank lines into paragraphs; if a paragraph is too long, split by sentence.
  const paragraphs = text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0 && !p.startsWith("#"));
  const out: string[] = [];
  for (const p of paragraphs) {
    if (p.length <= 600) {
      out.push(p);
    } else {
      let buf = "";
      for (const s of p.split(/(?<=[.!?])\s+/)) {
        if ((buf + " " + s).length > 600 && buf) {
          out.push(buf.trim());
          buf = s;
        } else {
          buf = buf ? buf + " " + s : s;
        }
      }
      if (buf.trim()) out.push(buf.trim());
    }
  }
  return out;
}

function loadDocs(): IndexedChunk[] {
  const docsDir = join(process.cwd(), "data", "docs");
  const files = readdirSync(docsDir).filter((f) => f.endsWith(".md")).sort();
  const chunks: IndexedChunk[] = [];
  for (const f of files) {
    const raw = readFileSync(join(docsDir, f), "utf8");
    const firstLine = raw.split("\n").find((l) => l.startsWith("# "));
    const docTitle = firstLine ? firstLine.replace(/^#\s*/, "").trim() : f;
    const pieces = chunkText(raw);
    pieces.forEach((text, i) => {
      const id = `${f.replace(/\.md$/, "")}#${i}`;
      chunks.push({ id, docTitle, text, vec: vectorize(text) });
    });
  }
  return chunks;
}

export function getIndex(): IndexedChunk[] {
  if (!cached) cached = loadDocs();
  return cached;
}

export function retrieve(query: string, topK = 3): ScoredChunk[] {
  const qvec = vectorize(query);
  if (qvec.size === 0) return [];
  const idx = getIndex();
  const scored = idx
    .map((c) => ({
      id: c.id,
      docTitle: c.docTitle,
      text: c.text,
      score: cosine(qvec, c.vec),
    }))
    .filter((c) => c.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
  return scored;
}

export function getAllChunks(): Chunk[] {
  return getIndex().map(({ id, docTitle, text }) => ({ id, docTitle, text }));
}

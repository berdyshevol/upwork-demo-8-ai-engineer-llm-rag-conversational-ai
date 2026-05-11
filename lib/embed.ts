// Tiny deterministic embedding: lowercase tokenization + TF weighting.
// Good enough for a 4-doc demo; no external API keys required at runtime.

const STOPWORDS = new Set([
  "a", "an", "the", "and", "or", "but", "of", "to", "in", "on", "for", "with",
  "is", "are", "was", "were", "be", "been", "being", "by", "as", "at", "from",
  "this", "that", "these", "those", "it", "its", "i", "you", "we", "they",
  "he", "she", "their", "our", "your", "do", "does", "did", "can", "could",
  "should", "would", "will", "shall", "may", "might", "must", "have", "has",
  "had", "what", "which", "who", "whom", "whose", "when", "where", "why",
  "how", "than", "then", "so", "such", "if", "no", "not", "any", "some",
  "all", "each", "every", "about", "into", "out", "over", "under", "again",
  "very", "just", "more", "most", "much", "many", "one", "two", "three",
]);

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOPWORDS.has(t));
}

export type SparseVec = Map<string, number>;

export function vectorize(text: string): SparseVec {
  const counts = new Map<string, number>();
  for (const t of tokenize(text)) {
    counts.set(t, (counts.get(t) ?? 0) + 1);
  }
  // sub-linear TF (log normalization)
  const v: SparseVec = new Map();
  for (const [k, c] of counts) v.set(k, 1 + Math.log(c));
  return v;
}

export function cosine(a: SparseVec, b: SparseVec): number {
  if (a.size === 0 || b.size === 0) return 0;
  const [small, large] = a.size < b.size ? [a, b] : [b, a];
  let dot = 0;
  for (const [k, v] of small) {
    const w = large.get(k);
    if (w !== undefined) dot += v * w;
  }
  if (dot === 0) return 0;
  let na = 0;
  for (const v of a.values()) na += v * v;
  let nb = 0;
  for (const v of b.values()) nb += v * v;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

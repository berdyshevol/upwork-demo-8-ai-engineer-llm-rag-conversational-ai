import type { ScoredChunk } from "./types";

// Compose a grounded answer from retrieved chunks. The "LLM" here is a
// deterministic template — adequate for a demo that runs without API keys
// and that must produce reliable citations.

const MIN_SCORE = 0.08;

export function composeAnswer(query: string, top: ScoredChunk[]): {
  text: string;
  citations: ScoredChunk[];
} {
  const strong = top.filter((c) => c.score >= MIN_SCORE);
  if (strong.length === 0) {
    return {
      text:
        "I don't know based on the provided docs. The seeded knowledge base only covers Acme Cloud — try asking about its overview, pricing, security, or integrations.",
      citations: [],
    };
  }

  // Take up to 2 strong chunks for the answer body.
  const used = strong.slice(0, 2);
  const lines: string[] = [];
  lines.push(`Here's what the Acme Cloud docs say about "${query}":`);
  used.forEach((c, i) => {
    const cleaned = c.text.replace(/\s+/g, " ").trim();
    lines.push("");
    lines.push(`${cleaned} [${i + 1}]`);
  });
  return { text: lines.join("\n"), citations: used };
}

export type Chunk = {
  id: string;
  docTitle: string;
  text: string;
};

export type ScoredChunk = Chunk & { score: number };

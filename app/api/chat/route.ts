import { NextRequest } from "next/server";
import { retrieve } from "@/lib/index-store";
import { composeAnswer } from "@/lib/answer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Body = { query?: string };

export async function POST(req: NextRequest) {
  let body: Body = {};
  try {
    body = await req.json();
  } catch {
    body = {};
  }
  const query = (body.query ?? "").toString().trim();
  if (!query) {
    return new Response(JSON.stringify({ error: "query required" }), {
      status: 400,
      headers: { "content-type": "application/json" },
    });
  }

  const top = retrieve(query, 3);
  const { text, citations } = composeAnswer(query, top);

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      // First frame: citations (so the UI can render the side panel).
      controller.enqueue(
        encoder.encode(
          JSON.stringify({
            type: "sources",
            citations: citations.map((c, i) => ({
              index: i + 1,
              id: c.id,
              docTitle: c.docTitle,
              text: c.text,
              score: Number(c.score.toFixed(4)),
            })),
          }) + "\n",
        ),
      );

      // Stream the answer word-by-word so it feels live.
      const tokens = text.match(/\S+\s*|\s+/g) ?? [text];
      for (const tok of tokens) {
        controller.enqueue(
          encoder.encode(JSON.stringify({ type: "delta", value: tok }) + "\n"),
        );
        await new Promise((r) => setTimeout(r, 12));
      }
      controller.enqueue(
        encoder.encode(JSON.stringify({ type: "done" }) + "\n"),
      );
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "content-type": "application/x-ndjson; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

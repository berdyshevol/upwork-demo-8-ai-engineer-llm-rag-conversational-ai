"use client";

import { useCallback, useRef, useState } from "react";

type Source = {
  index: number;
  id: string;
  docTitle: string;
  text: string;
  score: number;
};

type Message = {
  role: "user" | "assistant";
  content: string;
  sources?: Source[];
  done?: boolean;
};

const SAMPLE_QUESTIONS = [
  "What is Acme Cloud?",
  "How much does Acme Cloud cost?",
  "Is Acme Cloud SOC 2 certified?",
  "Which Acme Cloud integrations are available?",
];

function renderWithCitations(
  content: string,
  sources: Source[] | undefined,
  onClickCitation: (s: Source) => void,
  activeId: string | null,
) {
  if (!content) return null;
  const parts = content.split(/(\[\d+\])/g);
  return parts.map((part, i) => {
    const m = /^\[(\d+)\]$/.exec(part);
    if (m && sources) {
      const idx = parseInt(m[1], 10);
      const source = sources.find((s) => s.index === idx);
      if (source) {
        const isActive = activeId === source.id;
        return (
          <button
            key={i}
            type="button"
            data-testid="citation"
            data-citation-index={idx}
            data-active={isActive ? "true" : "false"}
            onClick={() => onClickCitation(source)}
            className="cite-pill"
            aria-label={`Open citation ${idx}: ${source.docTitle}`}
          >
            {idx}
          </button>
        );
      }
    }
    return (
      <span key={i} style={{ whiteSpace: "pre-wrap" }}>
        {part}
      </span>
    );
  });
}

export default function Page() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [activeSource, setActiveSource] = useState<Source | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const send = useCallback(
    async (q: string) => {
      const query = q.trim();
      if (!query || busy) return;
      setBusy(true);
      setInput("");
      setMessages((prev) => [
        ...prev,
        { role: "user", content: query },
        { role: "assistant", content: "", sources: [], done: false },
      ]);

      const ctrl = new AbortController();
      abortRef.current = ctrl;
      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ query }),
          signal: ctrl.signal,
        });
        if (!res.ok || !res.body) throw new Error("request failed");

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        // eslint-disable-next-line no-constant-condition
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          let nl: number;
          while ((nl = buffer.indexOf("\n")) >= 0) {
            const raw = buffer.slice(0, nl).trim();
            buffer = buffer.slice(nl + 1);
            if (!raw) continue;
            try {
              const evt = JSON.parse(raw) as
                | { type: "sources"; citations: Source[] }
                | { type: "delta"; value: string }
                | { type: "done" };
              setMessages((prev) => {
                const next = prev.slice();
                const last = next[next.length - 1];
                if (!last || last.role !== "assistant") return prev;
                if (evt.type === "sources") {
                  next[next.length - 1] = { ...last, sources: evt.citations };
                  if (evt.citations.length > 0 && !activeSource) {
                    // Don't auto-select; only on click.
                  }
                } else if (evt.type === "delta") {
                  next[next.length - 1] = {
                    ...last,
                    content: last.content + evt.value,
                  };
                } else if (evt.type === "done") {
                  next[next.length - 1] = { ...last, done: true };
                }
                return next;
              });
            } catch {
              // ignore malformed frames
            }
          }
        }
      } catch (err) {
        setMessages((prev) => {
          const next = prev.slice();
          const last = next[next.length - 1];
          if (last && last.role === "assistant" && !last.content) {
            next[next.length - 1] = {
              ...last,
              content: "Something went wrong contacting the server. Please try again.",
              done: true,
            };
          }
          return next;
        });
      } finally {
        setBusy(false);
        abortRef.current = null;
      }
    },
    [busy, activeSource],
  );

  return (
    <main className="min-h-screen px-4 py-6 md:py-10">
      <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-[1fr_360px]">
        <section className="card rounded-2xl p-5 md:p-7">
          <header className="mb-5">
            <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
              DocsChat — Mini RAG Demo
            </h1>
            <p className="mt-1 text-sm text-slate-300/80">
              Ask questions about the seeded Acme Cloud product docs. Answers are grounded in
              retrieved chunks; click any{" "}
              <span className="cite-pill" aria-hidden="true">
                n
              </span>{" "}
              citation to see its exact source on the right.
            </p>
          </header>

          <div className="mb-4 flex flex-wrap gap-2">
            {SAMPLE_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => send(q)}
                disabled={busy}
                className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-slate-100 hover:bg-white/10 disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>

          <div className="mb-4 flex max-h-[60vh] min-h-[280px] flex-col gap-3 overflow-y-auto rounded-xl border border-white/5 bg-black/20 p-4">
            {messages.length === 0 && (
              <p className="text-sm text-slate-400">
                No messages yet — try one of the sample questions above.
              </p>
            )}
            {messages.map((m, i) =>
              m.role === "user" ? (
                <div
                  key={i}
                  data-testid="user-message"
                  className="self-end max-w-[85%] rounded-2xl rounded-br-sm bg-accent/20 px-4 py-2 text-sm"
                >
                  {m.content}
                </div>
              ) : (
                <div
                  key={i}
                  data-testid="assistant-message"
                  className="self-start max-w-[90%] rounded-2xl rounded-bl-sm bg-white/5 px-4 py-3 text-sm leading-relaxed"
                >
                  {m.content
                    ? renderWithCitations(
                        m.content,
                        m.sources,
                        (s) => setActiveSource(s),
                        activeSource?.id ?? null,
                      )
                    : (
                      <span className="text-slate-400">Thinking…</span>
                    )}
                </div>
              ),
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="flex gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question about Acme Cloud…"
              className="flex-1 rounded-xl border border-white/10 bg-black/30 px-4 py-2.5 text-sm outline-none placeholder:text-slate-500 focus:border-accent/70"
              disabled={busy}
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              className="rounded-xl bg-accent px-5 py-2.5 text-sm font-medium text-white disabled:opacity-50"
            >
              Send
            </button>
          </form>
        </section>

        <aside
          data-testid="source-panel"
          className="card rounded-2xl p-5 md:sticky md:top-6 md:h-fit"
        >
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-300">
            Source panel
          </h2>
          {activeSource ? (
            <div data-testid="active-source" className="space-y-2">
              <div className="text-xs uppercase tracking-wider text-accent">
                {activeSource.docTitle}
              </div>
              <div className="text-xs text-slate-400">
                chunk <code>{activeSource.id}</code> · score{" "}
                {activeSource.score.toFixed(3)}
              </div>
              <p className="rounded-lg bg-black/30 p-3 text-sm leading-relaxed text-slate-100">
                {activeSource.text}
              </p>
            </div>
          ) : (
            <p className="text-sm text-slate-400">
              Click a citation pill in any answer to see the exact retrieved chunk here.
            </p>
          )}

          {/* Latest answer's source list, for quick scanning */}
          {(() => {
            const lastAssistant = [...messages]
              .reverse()
              .find((m) => m.role === "assistant" && m.sources && m.sources.length > 0);
            if (!lastAssistant || !lastAssistant.sources) return null;
            return (
              <div className="mt-5 border-t border-white/10 pt-4">
                <div className="mb-2 text-xs uppercase tracking-wider text-slate-400">
                  Retrieved for last question
                </div>
                <ol className="space-y-2">
                  {lastAssistant.sources.map((s) => (
                    <li key={s.id}>
                      <button
                        type="button"
                        onClick={() => setActiveSource(s)}
                        className="w-full rounded-lg border border-white/10 bg-white/5 p-2 text-left text-xs hover:bg-white/10"
                      >
                        <span className="cite-pill" aria-hidden="true">
                          {s.index}
                        </span>{" "}
                        <span className="font-medium text-slate-200">
                          {s.docTitle}
                        </span>
                        <div className="mt-1 line-clamp-2 text-slate-400">
                          {s.text}
                        </div>
                      </button>
                    </li>
                  ))}
                </ol>
              </div>
            );
          })()}
        </aside>
      </div>
    </main>
  );
}

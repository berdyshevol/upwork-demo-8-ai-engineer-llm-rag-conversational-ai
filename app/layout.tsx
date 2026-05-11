import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DocsChat — Mini RAG Demo",
  description:
    "A tiny retrieval-augmented chat over the Acme Cloud product docs. Ships with in-memory embeddings and inline citations.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}

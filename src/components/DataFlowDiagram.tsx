"use client";

import { useState } from "react";

type Step = {
  id: number;
  zone: "client" | "server" | "external";
  label: string;
  tech: string;
  detail: string;
  dataNote: string;
  color: string;
};

const STEPS: Step[] = [
  {
    id: 1,
    zone: "client",
    label: "User uploads document",
    tech: "React Component",
    detail:
      "The user pastes or uploads document text in the browser. The raw content never leaves this device.",
    dataNote: "Full document text — stays in browser memory only",
    color: "rose",
  },
  {
    id: 2,
    zone: "client",
    label: "EntityDB generates embeddings",
    tech: "Transformers.js (WASM)",
    detail:
      "EntityDB runs the Xenova/all-MiniLM-L6-v2 model directly in the browser via WebAssembly. Each text chunk is converted into a 384-dimensional vector embedding.",
    dataNote: "Text → 384-dim vector. All processing happens client-side",
    color: "rose",
  },
  {
    id: 3,
    zone: "client",
    label: "Stored in IndexedDB",
    tech: "EntityDB → IndexedDB",
    detail:
      "The text and its vector embedding are written to IndexedDB, the browser's built-in database. Data persists across page reloads but is scoped to this origin and device.",
    dataNote: "Encrypted at rest by the browser. Never sent to any server",
    color: "rose",
  },
  {
    id: 4,
    zone: "client",
    label: "User asks a question",
    tech: "React → EntityDB.query()",
    detail:
      "When the user asks a question, EntityDB embeds the query text and computes cosine similarity against all stored vectors locally. Only the top-k most relevant chunks are selected.",
    dataNote: "Semantic search runs entirely in-browser — no network call",
    color: "blush",
  },
  {
    id: 5,
    zone: "server",
    label: "Next.js API route proxies request",
    tech: "app/api/analyze/route.ts",
    detail:
      "The client sends only the relevant chunks (not the full document) to your Next.js API route. The route holds your HuggingFace API key in server-side environment variables — the key is never exposed to the client.",
    dataNote: "Only selected chunks leave the browser. API key stays server-side",
    color: "bark",
  },
  {
    id: 6,
    zone: "external",
    label: "HuggingFace LLM processes chunks",
    tech: "Inference Endpoint (dedicated)",
    detail:
      "Your fine-tuned LLM receives only the relevant chunks + the user's question. It generates the document breakdown and returns the response. With a dedicated Inference Endpoint, HuggingFace does not retain or train on your data.",
    dataNote: "Stateless — input is processed and discarded. No data stored",
    color: "sage",
  },
  {
    id: 7,
    zone: "server",
    label: "Next.js streams response back",
    tech: "API Route → Response",
    detail:
      "The API route forwards the LLM's response back to the browser. The server is stateless — it doesn't log, cache, or persist any of the request data.",
    dataNote: "Pass-through only. Nothing stored on your server",
    color: "bark",
  },
  {
    id: 8,
    zone: "client",
    label: "User sees the analysis",
    tech: "React Component",
    detail:
      "The LLM's document breakdown is displayed in the UI. The original document, embeddings, and all sensitive data remain in the browser's IndexedDB throughout the entire flow.",
    dataNote: "Full circle — sensitive data never left the browser",
    color: "rose",
  },
];

const ZONE_META = {
  client: {
    label: "Browser (Client)",
    border: "border-bark/30",
    bg: "bg-bark",
    badge: "bg-black/20 text-cream",
    icon: "🖥",
    note: "Sensitive data stays here",
  },
  server: {
    label: "Your Server (Next.js)",
    border: "border-bark/30",
    bg: "bg-bark",
    badge: "bg-black/20 text-cream",
    icon: "⚡",
    note: "Stateless proxy — no data stored",
  },
  external: {
    label: "External (HuggingFace)",
    border: "border-bark/30",
    bg: "bg-bark",
    badge: "bg-black/20 text-cream",
    icon: "🤗",
    note: "Dedicated endpoint — no data retained",
  },
};

const COLOR_MAP: Record<
  string,
  { dot: string; dotText: string; ring: string; text: string; arrow: string }
> = {
  rose: {
    dot: "bg-blush",
    dotText: "text-ground",
    ring: "ring-blush/40",
    text: "text-cream/80",
    arrow: "border-cream/15",
  },
  blush: {
    dot: "bg-cream",
    dotText: "text-ground",
    ring: "ring-cream/40",
    text: "text-cream/80",
    arrow: "border-cream/15",
  },
  bark: {
    dot: "bg-bark",
    dotText: "text-cream",
    ring: "ring-bark/40",
    text: "text-cream/80",
    arrow: "border-cream/15",
  },
  sage: {
    dot: "bg-sage",
    dotText: "text-ground",
    ring: "ring-sage/40",
    text: "text-cream/80",
    arrow: "border-cream/15",
  },
};

function ZoneBadge({ zone }: { zone: keyof typeof ZONE_META }) {
  const meta = ZONE_META[zone];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${meta.badge}`}
    >
      <span>{meta.icon}</span>
      {meta.label}
    </span>
  );
}

export default function DataFlowDiagram() {
  const [activeStep, setActiveStep] = useState<number | null>(null);

  const grouped: { zone: keyof typeof ZONE_META; steps: Step[] }[] = [];
  let current: (typeof grouped)[0] | null = null;
  for (const step of STEPS) {
    if (!current || current.zone !== step.zone) {
      current = { zone: step.zone as keyof typeof ZONE_META, steps: [] };
      grouped.push(current);
    }
    current.steps.push(step);
  }

  return (
    <section className="rounded-xl bg-rose-accent p-6">
      <h2 className="mb-2 text-lg font-extrabold text-cream">
        Architecture Data Flow
      </h2>
      <p className="mb-6 text-sm text-cream/60">
        Click any step to see exactly what data moves and where it stays.
        Privacy-sensitive data is highlighted.
      </p>

      <div className="space-y-4">
        {grouped.map((group, gi) => {
          const meta = ZONE_META[group.zone];
          return (
            <div key={gi}>
              <div
                className={`rounded-lg border ${meta.border} ${meta.bg} p-4`}
              >
                <div className="mb-3 flex items-center justify-between">
                  <ZoneBadge zone={group.zone} />
                  <span className="text-xs text-cream/40">{meta.note}</span>
                </div>

                <div className="space-y-2">
                  {group.steps.map((step, si) => {
                    const colors = COLOR_MAP[step.color];
                    const isActive = activeStep === step.id;

                    return (
                      <div key={step.id}>
                        <button
                          onClick={() =>
                            setActiveStep(isActive ? null : step.id)
                          }
                          className={`w-full rounded-lg border px-4 py-3 text-left transition-all ${
                            isActive
                              ? `border-black/10 bg-white/25 ring-2 ${colors.ring}`
                              : "border-black/5 bg-white/15 hover:bg-white/20"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${colors.dot} text-xs font-bold ${colors.dotText}`}
                            >
                              {step.id}
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-baseline gap-2">
                                <span className="font-medium text-cream">
                                  {step.label}
                                </span>
                                <span className="truncate text-xs text-cream/40">
                                  {step.tech}
                                </span>
                              </div>
                            </div>

                            <span
                              className={`text-xs text-cream/40 transition-transform ${
                                isActive ? "rotate-90" : ""
                              }`}
                            >
                              ▶
                            </span>
                          </div>
                        </button>

                        {isActive && (
                          <div className="ml-10 mt-2 space-y-2 rounded-lg bg-black/15 p-4">
                            <p className="text-sm leading-relaxed text-cream/80">
                              {step.detail}
                            </p>
                            <div
                              className={`flex items-start gap-2 rounded-md bg-black/5 px-3 py-2 text-xs ${colors.text}`}
                            >
                              <span className="mt-0.5 shrink-0">📦</span>
                              <span>{step.dataNote}</span>
                            </div>
                          </div>
                        )}

                        {si < group.steps.length - 1 && (
                          <div className="ml-[1.85rem] flex h-4 justify-start">
                            <div
                              className={`w-px border-l-2 border-dashed ${colors.arrow}`}
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {gi < grouped.length - 1 && (
                <div className="flex justify-center py-1">
                  <div className="flex flex-col items-center">
                    <div className="h-3 w-px bg-cream/20" />
                    <div className="text-cream/40">▼</div>
                    <div className="rounded-full bg-black/15 px-3 py-0.5 text-xs text-cream/60">
                      {gi === 0
                        ? "only relevant chunks sent"
                        : gi === 1 && grouped[gi + 1]?.zone === "external"
                        ? "API key + chunks forwarded"
                        : gi === 2
                        ? "LLM response returned"
                        : "response streamed back"}
                    </div>
                    <div className="h-3 w-px bg-cream/20" />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-blush/40 bg-black/10 p-3">
          <h4 className="mb-1 text-xs font-semibold uppercase tracking-wider text-cream/80">
            Client (Browser)
          </h4>
          <p className="text-xs leading-relaxed text-cream/60">
            Full document, all embeddings, and IndexedDB storage. Sensitive data
            never leaves this boundary.
          </p>
        </div>
        <div className="rounded-lg border border-bark/40 bg-black/10 p-3">
          <h4 className="mb-1 text-xs font-semibold uppercase tracking-wider text-cream/80">
            Server (Next.js)
          </h4>
          <p className="text-xs leading-relaxed text-cream/60">
            Stateless proxy. Only holds API keys in env vars. Passes chunks to
            HuggingFace and streams responses. No persistence.
          </p>
        </div>
        <div className="rounded-lg border border-sage/40 bg-black/10 p-3">
          <h4 className="mb-1 text-xs font-semibold uppercase tracking-wider text-cream/80">
            External (HuggingFace)
          </h4>
          <p className="text-xs leading-relaxed text-cream/60">
            Dedicated Inference Endpoint. Receives only relevant chunks,
            processes them, returns response. No data retained.
          </p>
        </div>
      </div>
    </section>
  );
}

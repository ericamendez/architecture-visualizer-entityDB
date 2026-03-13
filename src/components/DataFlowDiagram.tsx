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
    color: "indigo",
  },
  {
    id: 2,
    zone: "client",
    label: "EntityDB generates embeddings",
    tech: "Transformers.js (WASM)",
    detail:
      "EntityDB runs the Xenova/all-MiniLM-L6-v2 model directly in the browser via WebAssembly. Each text chunk is converted into a 384-dimensional vector embedding.",
    dataNote: "Text → 384-dim vector. All processing happens client-side",
    color: "indigo",
  },
  {
    id: 3,
    zone: "client",
    label: "Stored in IndexedDB",
    tech: "EntityDB → IndexedDB",
    detail:
      "The text and its vector embedding are written to IndexedDB, the browser's built-in database. Data persists across page reloads but is scoped to this origin and device.",
    dataNote: "Encrypted at rest by the browser. Never sent to any server",
    color: "indigo",
  },
  {
    id: 4,
    zone: "client",
    label: "User asks a question",
    tech: "React → EntityDB.query()",
    detail:
      "When the user asks a question, EntityDB embeds the query text and computes cosine similarity against all stored vectors locally. Only the top-k most relevant chunks are selected.",
    dataNote: "Semantic search runs entirely in-browser — no network call",
    color: "amber",
  },
  {
    id: 5,
    zone: "server",
    label: "Next.js API route proxies request",
    tech: "app/api/analyze/route.ts",
    detail:
      "The client sends only the relevant chunks (not the full document) to your Next.js API route. The route holds your HuggingFace API key in server-side environment variables — the key is never exposed to the client.",
    dataNote: "Only selected chunks leave the browser. API key stays server-side",
    color: "violet",
  },
  {
    id: 6,
    zone: "external",
    label: "HuggingFace LLM processes chunks",
    tech: "Inference Endpoint (dedicated)",
    detail:
      "Your fine-tuned LLM receives only the relevant chunks + the user's question. It generates the document breakdown and returns the response. With a dedicated Inference Endpoint, HuggingFace does not retain or train on your data.",
    dataNote: "Stateless — input is processed and discarded. No data stored",
    color: "emerald",
  },
  {
    id: 7,
    zone: "server",
    label: "Next.js streams response back",
    tech: "API Route → Response",
    detail:
      "The API route forwards the LLM's response back to the browser. The server is stateless — it doesn't log, cache, or persist any of the request data.",
    dataNote: "Pass-through only. Nothing stored on your server",
    color: "violet",
  },
  {
    id: 8,
    zone: "client",
    label: "User sees the analysis",
    tech: "React Component",
    detail:
      "The LLM's document breakdown is displayed in the UI. The original document, embeddings, and all sensitive data remain in the browser's IndexedDB throughout the entire flow.",
    dataNote: "Full circle — sensitive data never left the browser",
    color: "indigo",
  },
];

const ZONE_META = {
  client: {
    label: "Browser (Client)",
    border: "border-indigo-500/30",
    bg: "bg-indigo-500/5",
    badge: "bg-indigo-500/20 text-indigo-300",
    icon: "🖥",
    note: "Sensitive data stays here",
  },
  server: {
    label: "Your Server (Next.js)",
    border: "border-violet-500/30",
    bg: "bg-violet-500/5",
    badge: "bg-violet-500/20 text-violet-300",
    icon: "⚡",
    note: "Stateless proxy — no data stored",
  },
  external: {
    label: "External (HuggingFace)",
    border: "border-emerald-500/30",
    bg: "bg-emerald-500/5",
    badge: "bg-emerald-500/20 text-emerald-300",
    icon: "🤗",
    note: "Dedicated endpoint — no data retained",
  },
};

const COLOR_MAP: Record<string, { dot: string; ring: string; text: string; arrow: string }> = {
  indigo: {
    dot: "bg-indigo-400",
    ring: "ring-indigo-400/30",
    text: "text-indigo-400",
    arrow: "border-indigo-500/40",
  },
  amber: {
    dot: "bg-amber-400",
    ring: "ring-amber-400/30",
    text: "text-amber-400",
    arrow: "border-amber-500/40",
  },
  violet: {
    dot: "bg-violet-400",
    ring: "ring-violet-400/30",
    text: "text-violet-400",
    arrow: "border-violet-500/40",
  },
  emerald: {
    dot: "bg-emerald-400",
    ring: "ring-emerald-400/30",
    text: "text-emerald-400",
    arrow: "border-emerald-500/40",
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
    <section className="rounded-xl border border-gray-800 bg-gray-900 p-6">
      <h2 className="mb-2 text-lg font-semibold text-gray-300">
        Architecture Data Flow
      </h2>
      <p className="mb-6 text-sm text-gray-500">
        Click any step to see exactly what data moves and where it stays.
        Privacy-sensitive data is highlighted.
      </p>

      <div className="space-y-4">
        {grouped.map((group, gi) => {
          const meta = ZONE_META[group.zone];
          return (
            <div key={gi}>
              {/* Zone container */}
              <div
                className={`rounded-lg border ${meta.border} ${meta.bg} p-4`}
              >
                <div className="mb-3 flex items-center justify-between">
                  <ZoneBadge zone={group.zone} />
                  <span className="text-xs text-gray-600">{meta.note}</span>
                </div>

                <div className="space-y-2">
                  {group.steps.map((step, si) => {
                    const colors = COLOR_MAP[step.color];
                    const isActive = activeStep === step.id;

                    return (
                      <div key={step.id}>
                        {/* Step row */}
                        <button
                          onClick={() =>
                            setActiveStep(isActive ? null : step.id)
                          }
                          className={`w-full rounded-lg border px-4 py-3 text-left transition-all ${
                            isActive
                              ? `border-gray-600 bg-gray-800 ring-2 ${colors.ring}`
                              : "border-gray-800 bg-gray-800/50 hover:border-gray-700 hover:bg-gray-800/80"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            {/* Step number */}
                            <div
                              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${colors.dot} text-xs font-bold text-gray-950`}
                            >
                              {step.id}
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-baseline gap-2">
                                <span className="font-medium text-gray-200">
                                  {step.label}
                                </span>
                                <span className="truncate text-xs text-gray-600">
                                  {step.tech}
                                </span>
                              </div>
                            </div>

                            {/* Expand indicator */}
                            <span
                              className={`text-xs text-gray-600 transition-transform ${
                                isActive ? "rotate-90" : ""
                              }`}
                            >
                              ▶
                            </span>
                          </div>
                        </button>

                        {/* Expanded detail */}
                        {isActive && (
                          <div className="ml-10 mt-2 space-y-2 rounded-lg border border-gray-800 bg-gray-950 p-4">
                            <p className="text-sm leading-relaxed text-gray-300">
                              {step.detail}
                            </p>
                            <div
                              className={`flex items-start gap-2 rounded-md bg-gray-900 px-3 py-2 text-xs ${colors.text}`}
                            >
                              <span className="mt-0.5 shrink-0">📦</span>
                              <span>{step.dataNote}</span>
                            </div>
                          </div>
                        )}

                        {/* Arrow between steps within same zone */}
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

              {/* Arrow between zones */}
              {gi < grouped.length - 1 && (
                <div className="flex justify-center py-1">
                  <div className="flex flex-col items-center">
                    <div className="h-3 w-px bg-gray-700" />
                    <div className="text-gray-600">▼</div>
                    <div className="rounded-full bg-gray-800 px-3 py-0.5 text-xs text-gray-500">
                      {gi === 0
                        ? "only relevant chunks sent"
                        : gi === 1 && grouped[gi + 1]?.zone === "external"
                        ? "API key + chunks forwarded"
                        : gi === 2
                        ? "LLM response returned"
                        : "response streamed back"}
                    </div>
                    <div className="h-3 w-px bg-gray-700" />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Privacy summary */}
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-indigo-500/20 bg-indigo-500/5 p-3">
          <h4 className="mb-1 text-xs font-semibold uppercase tracking-wider text-indigo-400">
            Client (Browser)
          </h4>
          <p className="text-xs leading-relaxed text-gray-400">
            Full document, all embeddings, and IndexedDB storage. Sensitive data
            never leaves this boundary.
          </p>
        </div>
        <div className="rounded-lg border border-violet-500/20 bg-violet-500/5 p-3">
          <h4 className="mb-1 text-xs font-semibold uppercase tracking-wider text-violet-400">
            Server (Next.js)
          </h4>
          <p className="text-xs leading-relaxed text-gray-400">
            Stateless proxy. Only holds API keys in env vars. Passes chunks to
            HuggingFace and streams responses. No persistence.
          </p>
        </div>
        <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3">
          <h4 className="mb-1 text-xs font-semibold uppercase tracking-wider text-emerald-400">
            External (HuggingFace)
          </h4>
          <p className="text-xs leading-relaxed text-gray-400">
            Dedicated Inference Endpoint. Receives only relevant chunks,
            processes them, returns response. No data retained.
          </p>
        </div>
      </div>
    </section>
  );
}

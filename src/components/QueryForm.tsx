"use client";

import { useState } from "react";
import type { VectorRecord, LogEntry } from "../types";

interface QueryFormProps {
  query: (text: string, limit?: number) => Promise<VectorRecord[]>;
  addLog: (type: LogEntry["type"], message: string) => void;
  disabled: boolean;
  onBusyChange: (busy: string | null) => void;
  onModelStatusChange: (status: "loading" | "ready" | "idle") => void;
  busy: string | null;
}

export default function QueryForm({
  query,
  addLog,
  disabled,
  onBusyChange,
  onModelStatusChange,
  busy,
}: QueryFormProps) {
  const [text, setText] = useState("");
  const [results, setResults] = useState<VectorRecord[]>([]);

  const handleQuery = async () => {
    if (!text.trim()) return;
    onBusyChange("query");
    onModelStatusChange("loading");
    addLog("info", `Querying: "${text}" — computing similarity...`);

    const start = performance.now();
    try {
      const res = await query(text.trim());
      const elapsed = (performance.now() - start).toFixed(0);
      setResults(res);
      addLog("result", `Query returned ${res.length} result(s) (${elapsed}ms)`);
    } catch (err: any) {
      addLog("error", `Query failed: ${err.message}`);
    } finally {
      onBusyChange(null);
      onModelStatusChange("ready");
    }
  };

  return (
    <section className="rounded-xl bg-blush p-6">
      <h2 className="mb-4 text-lg font-extrabold text-ground">
        Semantic Query
      </h2>
      <p className="mb-3 text-sm text-ground/60">
        Your query text is embedded and compared against every stored vector
        using cosine similarity. Results are ranked by similarity score.
      </p>
      <div className="flex gap-3">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleQuery()}
          placeholder="Search by meaning..."
          disabled={disabled}
          className="flex-1 rounded-lg border border-black/10 bg-white/30 px-4 py-2.5 text-sm text-ground placeholder-ground/40 outline-none focus:border-ground/30 focus:bg-white/40 disabled:opacity-50"
        />
        <button
          onClick={handleQuery}
          disabled={disabled || !text.trim()}
          className="rounded-lg bg-ground px-5 py-2.5 text-sm font-medium text-cream hover:bg-ground/80 disabled:opacity-40"
        >
          {busy === "query" ? "Querying..." : "Query"}
        </button>
      </div>

      {results.length > 0 && (
        <div className="mt-4 space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-ground/50">
            Results
          </h3>
          {results.map((r, i) => (
            <div
              key={r.id}
              className="flex items-center justify-between rounded-lg bg-white/20 px-4 py-2.5"
            >
              <div className="flex items-baseline gap-3">
                <span className="text-xs font-mono text-ground/40">
                  #{i + 1}
                </span>
                <span className="text-sm text-ground">{r.text}</span>
              </div>
              <span className="ml-4 shrink-0 rounded-md bg-ground/10 px-2.5 py-1 text-xs font-mono font-semibold text-ground">
                {(r.similarity! * 100).toFixed(1)}%
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

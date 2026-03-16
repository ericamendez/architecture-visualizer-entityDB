"use client";

import { useState } from "react";
import type { LogEntry } from "../types";

const SAMPLE_TEXTS = [
  "The quick brown fox jumps over the lazy dog",
  "Machine learning is transforming the world of technology",
  "A beautiful sunset over the ocean waves",
  "TypeScript adds static typing to JavaScript",
  "The cat sat on the warm windowsill watching birds",
  "Neural networks can learn complex patterns from data",
  "Fresh coffee brewing on a rainy morning",
  "React and Next.js are popular web frameworks",
  "The astronaut floated weightlessly inside the space station",
  "Vector databases enable semantic search capabilities",
];

interface InsertFormProps {
  insert: (text: string) => Promise<number>;
  onRecordsChanged: () => void;
  addLog: (type: LogEntry["type"], message: string) => void;
  disabled: boolean;
  onBusyChange: (busy: string | null) => void;
  onModelStatusChange: (status: "loading" | "ready" | "idle") => void;
  busy: string | null;
}

export default function InsertForm({
  insert,
  onRecordsChanged,
  addLog,
  disabled,
  onBusyChange,
  onModelStatusChange,
  busy,
}: InsertFormProps) {
  const [text, setText] = useState("");

  const handleInsert = async () => {
    if (!text.trim()) return;
    onBusyChange("insert");
    onModelStatusChange("loading");
    addLog("info", `Inserting: "${text}" — generating embedding...`);

    const start = performance.now();
    try {
      const key = await insert(text.trim());
      const elapsed = (performance.now() - start).toFixed(0);
      addLog("success", `Inserted with key=${key} (${elapsed}ms)`);
      setText("");
      onRecordsChanged();
    } catch (err: any) {
      addLog("error", `Insert failed: ${err.message}`);
    } finally {
      onBusyChange(null);
      onModelStatusChange("ready");
    }
  };

  const handleBulkInsert = async () => {
    onBusyChange("bulk");
    onModelStatusChange("loading");
    addLog("info", `Bulk inserting ${SAMPLE_TEXTS.length} sample records...`);

    const start = performance.now();
    try {
      for (const sample of SAMPLE_TEXTS) {
        await insert(sample);
      }
      const elapsed = (performance.now() - start).toFixed(0);
      addLog(
        "success",
        `Bulk insert complete — ${SAMPLE_TEXTS.length} records (${elapsed}ms)`
      );
      onRecordsChanged();
    } catch (err: any) {
      addLog("error", `Bulk insert failed: ${err.message}`);
    } finally {
      onBusyChange(null);
      onModelStatusChange("ready");
    }
  };

  return (
    <section className="rounded-xl bg-rose-accent p-6">
      <h2 className="mb-4 text-lg font-extrabold text-cream">
        Insert Text
      </h2>
      <p className="mb-3 text-sm text-cream/60">
        EntityDB generates a vector embedding from your text using the
        Xenova/all-MiniLM-L6-v2 model, then stores it in IndexedDB.
      </p>
      <div className="flex gap-3">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleInsert()}
          placeholder="Type any sentence..."
          disabled={disabled}
          className="flex-1 rounded-lg border border-black/10 bg-white/20 px-4 py-2.5 text-sm text-black placeholder-cream/40 outline-none focus:border-cream/30 focus:bg-white/30 disabled:opacity-50"
        />
        <button
          onClick={handleInsert}
          disabled={disabled || !text.trim()}
          className="rounded-lg bg-ground px-5 py-2.5 text-sm font-medium text-cream hover:bg-ground/80 disabled:opacity-40"
        >
          {busy === "insert" ? "Inserting..." : "Insert"}
        </button>
      </div>
      <button
        onClick={handleBulkInsert}
        disabled={disabled}
        className="mt-3 w-full rounded-lg border border-cream/20 px-4 py-2 text-sm text-cream hover:bg-black/10 disabled:opacity-40"
      >
        {busy === "bulk" ? "Inserting samples..." : "Load 10 sample records"}
      </button>
    </section>
  );
}

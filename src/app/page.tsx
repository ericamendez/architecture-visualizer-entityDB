"use client";

import { useEffect, useState, useCallback } from "react";
import { useEntityDB } from "../hooks/useEntityDB";
import { useLogger } from "../hooks/useLogger";
import type { VectorRecord } from "../types";

import InsertForm from "../components/InsertForm";
import QueryForm from "../components/QueryForm";
import DeleteForm from "../components/DeleteForm";
import RecordsList from "../components/RecordsList";
import ActivityLog from "../components/ActivityLog";
import DataFlowDiagram from "../components/DataFlowDiagram";

export default function Home() {
  const { ready, loading, insert, query, remove, clearAll, listAll } =
    useEntityDB();

  const { logs, addLog } = useLogger();

  const [records, setRecords] = useState<VectorRecord[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [modelStatus, setModelStatus] = useState<
    "loading" | "ready" | "idle"
  >("idle");

  const refreshRecords = useCallback(async () => {
    try {
      const all = await listAll();
      setRecords(all);
    } catch (err: any) {
      addLog("error", `Failed to list records: ${err.message}`);
    }
  }, [listAll, addLog]);

  useEffect(() => {
    if (ready) {
      addLog("success", "EntityDB initialised (Xenova/all-MiniLM-L6-v2)");
      refreshRecords();
    }
    if (!loading && !ready) {
      addLog("error", "EntityDB failed to load");
    }
  }, [ready, loading, addLog, refreshRecords]);

  const isBusy = busy !== null;

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-rose-accent border-t-transparent" />
          <p className="text-ground/60">Loading EntityDB & Transformers.js...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col gap-8 px-4 py-10">
      <header className="text-center">
        <h1 className="text-4xl font-bold tracking-tight text-ground">
          EntityDB Playground
        </h1>
        <p className="mt-2 text-ground/70">
          In-browser vector database powered by IndexedDB + Transformers.js
        </p>
        <div className="mt-3 flex items-center justify-center gap-2 text-sm">
          <span
            className={`inline-block h-2.5 w-2.5 rounded-full ${
              ready ? "bg-sage" : "bg-rose-accent"
            }`}
          />
          <span className="text-ground/60">
            {ready ? "Connected" : "Disconnected"}
          </span>
          {modelStatus === "loading" && (
            <span className="ml-3 animate-pulse text-blush">
              Model working...
            </span>
          )}
          {modelStatus === "ready" && (
            <span className="ml-3 text-sage">Model ready</span>
          )}
        </div>
      </header>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="flex flex-col gap-6">
          <InsertForm
            insert={insert}
            onRecordsChanged={refreshRecords}
            addLog={addLog}
            disabled={isBusy}
            onBusyChange={setBusy}
            onModelStatusChange={setModelStatus}
            busy={busy}
          />

          <QueryForm
            query={query}
            addLog={addLog}
            disabled={isBusy}
            onBusyChange={setBusy}
            onModelStatusChange={setModelStatus}
            busy={busy}
          />

          <DeleteForm
            remove={remove}
            clearAll={clearAll}
            onRecordsChanged={refreshRecords}
            addLog={addLog}
            disabled={isBusy}
            onBusyChange={setBusy}
            busy={busy}
          />
        </div>

        <div className="flex flex-col gap-6">
          <RecordsList
            records={records}
            onRefresh={refreshRecords}
            disabled={isBusy}
          />

          <ActivityLog logs={logs} />
        </div>
      </div>

      <DataFlowDiagram />
    </div>
  );
}

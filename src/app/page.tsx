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
  // ---- Hook: EntityDB connection + operations ----
  // useEntityDB dynamically imports the library and exposes
  // insert / query / remove / clearAll / listAll as stable callbacks.
  const { ready, loading, insert, query, remove, clearAll, listAll } =
    useEntityDB();

  // ---- Hook: activity logger ----
  const { logs, addLog } = useLogger();

  // ---- Shared UI state ----
  const [records, setRecords] = useState<VectorRecord[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [modelStatus, setModelStatus] = useState<
    "loading" | "ready" | "idle"
  >("idle");

  // Fetch all stored records from IndexedDB
  const refreshRecords = useCallback(async () => {
    try {
      const all = await listAll();
      setRecords(all);
    } catch (err: any) {
      addLog("error", `Failed to list records: ${err.message}`);
    }
  }, [listAll, addLog]);

  // Log connection status and load initial records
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
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
          <p className="text-gray-400">Loading EntityDB & Transformers.js...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col gap-8 px-4 py-10">
      {/* ---- Header ---- */}
      <header className="text-center">
        <h1 className="text-4xl font-bold tracking-tight text-white">
          EntityDB Playground
        </h1>
        <p className="mt-2 text-gray-400">
          In-browser vector database powered by IndexedDB + Transformers.js
        </p>
        <div className="mt-3 flex items-center justify-center gap-2 text-sm">
          <span
            className={`inline-block h-2.5 w-2.5 rounded-full ${
              ready ? "bg-emerald-400" : "bg-red-400"
            }`}
          />
          <span className="text-gray-500">
            {ready ? "Connected" : "Disconnected"}
          </span>
          {modelStatus === "loading" && (
            <span className="ml-3 animate-pulse text-amber-400">
              Model working...
            </span>
          )}
          {modelStatus === "ready" && (
            <span className="ml-3 text-emerald-400">Model ready</span>
          )}
        </div>
      </header>

      {/* ---- Two-column layout ---- */}
      <div className="grid gap-8 lg:grid-cols-2">
        {/* Left: operations — each component receives specific EntityDB callbacks */}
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

        {/* Right: data display */}
        <div className="flex flex-col gap-6">
          <RecordsList
            records={records}
            onRefresh={refreshRecords}
            disabled={isBusy}
          />

          <ActivityLog logs={logs} />
        </div>
      </div>

      {/* ---- Architecture Data Flow ---- */}
      <DataFlowDiagram />
    </div>
  );
}

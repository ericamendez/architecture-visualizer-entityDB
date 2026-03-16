"use client";

import { useState } from "react";
import type { LogEntry } from "../types";

interface DeleteFormProps {
  remove: (id: number) => Promise<void>;
  clearAll: () => Promise<void>;
  onRecordsChanged: () => void;
  addLog: (type: LogEntry["type"], message: string) => void;
  disabled: boolean;
  onBusyChange: (busy: string | null) => void;
  busy: string | null;
}

export default function DeleteForm({
  remove,
  clearAll,
  onRecordsChanged,
  addLog,
  disabled,
  onBusyChange,
  busy,
}: DeleteFormProps) {
  const [idInput, setIdInput] = useState("");

  const handleDelete = async () => {
    if (!idInput.trim()) return;
    const id = Number(idInput);
    if (isNaN(id)) {
      addLog("error", "ID must be a number");
      return;
    }
    onBusyChange("delete");
    addLog("info", `Deleting record id=${id}...`);
    try {
      await remove(id);
      addLog("success", `Deleted id=${id}`);
      setIdInput("");
      onRecordsChanged();
    } catch (err: any) {
      addLog("error", `Delete failed: ${err.message}`);
    } finally {
      onBusyChange(null);
    }
  };

  const handleClearAll = async () => {
    onBusyChange("clear");
    addLog("info", "Clearing all records...");
    try {
      await clearAll();
      addLog("success", "All records cleared");
      onRecordsChanged();
    } catch (err: any) {
      addLog("error", `Clear failed: ${err.message}`);
    } finally {
      onBusyChange(null);
    }
  };

  return (
    <section className="rounded-xl bg-sage p-6">
      <h2 className="mb-4 text-lg font-extrabold text-ground">
        Delete Record
      </h2>
      <div className="flex gap-3">
        <input
          type="text"
          value={idInput}
          onChange={(e) => setIdInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleDelete()}
          placeholder="Record ID (number)"
          disabled={disabled}
          className="w-40 rounded-lg border border-black/10 bg-white/20 px-4 py-2.5 text-sm text-ground placeholder-ground/40 outline-none focus:border-ground/30 focus:bg-white/30 disabled:opacity-50"
        />
        <button
          onClick={handleDelete}
          disabled={disabled || !idInput.trim()}
          className="rounded-lg bg-rose-accent px-5 py-2.5 text-sm font-medium text-cream hover:bg-rose-hover disabled:opacity-40"
        >
          {busy === "delete" ? "Deleting..." : "Delete"}
        </button>
        <button
          onClick={handleClearAll}
          disabled={disabled}
          className="rounded-lg border border-ground/20 px-5 py-2.5 text-sm font-medium text-ground hover:bg-black/10 disabled:opacity-40"
        >
          {busy === "clear" ? "Clearing..." : "Clear All"}
        </button>
      </div>
    </section>
  );
}

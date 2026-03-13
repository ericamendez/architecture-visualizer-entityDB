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
    <section className="rounded-xl border border-gray-800 bg-gray-900 p-6">
      <h2 className="mb-4 text-lg font-semibold text-rose-400">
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
          className="w-40 rounded-lg border border-gray-700 bg-gray-800 px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none focus:border-rose-500 disabled:opacity-50"
        />
        <button
          onClick={handleDelete}
          disabled={disabled || !idInput.trim()}
          className="rounded-lg bg-rose-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-rose-500 disabled:opacity-40"
        >
          {busy === "delete" ? "Deleting..." : "Delete"}
        </button>
        <button
          onClick={handleClearAll}
          disabled={disabled}
          className="rounded-lg border border-rose-800 px-5 py-2.5 text-sm font-medium text-rose-400 hover:bg-rose-950 disabled:opacity-40"
        >
          {busy === "clear" ? "Clearing..." : "Clear All"}
        </button>
      </div>
    </section>
  );
}

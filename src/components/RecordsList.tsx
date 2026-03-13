"use client";

import type { VectorRecord } from "../types";

interface RecordsListProps {
  records: VectorRecord[];
  onRefresh: () => void;
  disabled: boolean;
}

export default function RecordsList({
  records,
  onRefresh,
  disabled,
}: RecordsListProps) {
  return (
    <section className="rounded-xl border border-gray-800 bg-gray-900 p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-amber-400">
          Stored Records
        </h2>
        <button
          onClick={onRefresh}
          disabled={disabled}
          className="text-xs text-gray-500 hover:text-white disabled:opacity-40"
        >
          Refresh
        </button>
      </div>
      {records.length === 0 ? (
        <p className="text-sm text-gray-600">
          No records yet. Insert some text above to get started.
        </p>
      ) : (
        <div className="max-h-64 space-y-1.5 overflow-y-auto pr-1">
          {records.map((r) => (
            <div
              key={r.id}
              className="flex items-center gap-3 rounded-lg bg-gray-800/50 px-3 py-2"
            >
              <span className="shrink-0 rounded bg-gray-700 px-2 py-0.5 font-mono text-xs text-gray-400">
                {r.id}
              </span>
              <span className="truncate text-sm text-gray-300">{r.text}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

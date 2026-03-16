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
    <section className="rounded-xl bg-sage p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-extrabold text-ground">
          Stored Records
        </h2>
        <button
          onClick={onRefresh}
          disabled={disabled}
          className="text-xs text-ground/50 hover:text-ground disabled:opacity-40"
        >
          Refresh
        </button>
      </div>
      {records.length === 0 ? (
        <p className="text-sm text-ground/50">
          No records yet. Insert some text above to get started.
        </p>
      ) : (
        <div className="max-h-64 space-y-1.5 overflow-y-auto pr-1">
          {records.map((r) => (
            <div
              key={r.id}
              className="flex items-center gap-3 rounded-lg bg-white/15 px-3 py-2"
            >
              <span className="shrink-0 rounded bg-ground/15 px-2 py-0.5 font-mono text-xs text-ground">
                {r.id}
              </span>
              <span className="truncate text-sm text-ground">{r.text}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

"use client";

import { useEffect, useRef } from "react";
import type { LogEntry } from "../types";

interface ActivityLogProps {
  logs: LogEntry[];
}

export default function ActivityLog({ logs }: ActivityLogProps) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  return (
    <section className="flex flex-1 flex-col rounded-xl border border-gray-800 bg-gray-900 p-6">
      <h2 className="mb-4 text-lg font-semibold text-gray-400">
        Activity Log
      </h2>
      <div className="flex-1 overflow-y-auto rounded-lg bg-gray-950 p-3 font-mono text-xs leading-relaxed max-h-96">
        {logs.length === 0 && (
          <p className="text-gray-700">Waiting for activity...</p>
        )}
        {logs.map((log) => (
          <div key={log.id} className="flex gap-2">
            <span className="shrink-0 text-gray-700">{log.timestamp}</span>
            <span
              className={
                log.type === "success"
                  ? "text-emerald-400"
                  : log.type === "error"
                  ? "text-rose-400"
                  : log.type === "result"
                  ? "text-indigo-400"
                  : "text-gray-500"
              }
            >
              {log.message}
            </span>
          </div>
        ))}
        <div ref={endRef} />
      </div>
    </section>
  );
}

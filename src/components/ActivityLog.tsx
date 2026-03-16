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
    <section className="flex flex-1 flex-col rounded-xl bg-bark p-6">
      <h2 className="mb-4 text-lg font-extrabold text-cream">
        Activity Log
      </h2>
      <div className="flex-1 overflow-y-auto rounded-lg bg-black/20 p-3 font-mono text-xs leading-relaxed max-h-96">
        {logs.length === 0 && (
          <p className="text-cream/30">Waiting for activity...</p>
        )}
        {logs.map((log) => (
          <div key={log.id} className="flex gap-2">
            <span className="shrink-0 text-cream/30">{log.timestamp}</span>
            <span
              className={
                log.type === "success"
                  ? "text-sage-hover"
                  : log.type === "error"
                  ? "text-blush"
                  : log.type === "result"
                  ? "text-rose-hover"
                  : "text-cream/60"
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

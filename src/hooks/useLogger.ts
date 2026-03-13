"use client";

import { useState, useCallback, useRef } from "react";
import type { LogEntry } from "../types";

/**
 * Lightweight logging hook used by UI components to record
 * EntityDB operations (insert, query, delete) and their outcomes.
 */
export function useLogger() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const idRef = useRef(0);

  const addLog = useCallback((type: LogEntry["type"], message: string) => {
    const entry: LogEntry = {
      id: idRef.current++,
      timestamp: new Date().toLocaleTimeString(),
      type,
      message,
    };
    setLogs((prev) => [...prev, entry]);
  }, []);

  return { logs, addLog };
}

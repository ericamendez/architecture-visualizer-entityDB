"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import type { VectorRecord } from "../types";

/**
 * Custom hook that initialises EntityDB in the browser and exposes
 * every database operation as a stable callback.
 *
 * EntityDB is imported dynamically because it depends on IndexedDB
 * and Transformers.js — both browser-only APIs.
 */
export function useEntityDB() {
  const dbRef = useRef<any>(null);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);

  // ---- Initialise EntityDB on mount ----
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        // Dynamic import keeps Next.js from trying to bundle browser-only
        // code on the server side.
        const { EntityDB } = await import("@babycommando/entity-db");

        const instance = new EntityDB({
          vectorPath: "playground_vectors",
          model: "Xenova/all-MiniLM-L6-v2",
        });

        if (!cancelled) {
          dbRef.current = instance;
          setReady(true);
        }
      } catch (err) {
        console.error("Failed to initialise EntityDB:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // ---- Insert: text → embedding → IndexedDB ----
  const insert = useCallback(async (text: string): Promise<number> => {
    // db.insert() calls Transformers.js to generate a 384-dim embedding
    // from the text, then writes {text, vector} into the "vectors" object store.
    return dbRef.current.insert({ text });
  }, []);

  // ---- Query: text → embedding → cosine similarity search ----
  const query = useCallback(
    async (text: string, limit = 10): Promise<VectorRecord[]> => {
      // db.query() embeds the query text, retrieves all stored vectors,
      // computes cosine similarity for each, and returns sorted results.
      const results = await dbRef.current.query(text, { limit });
      return results.map((r: any) => ({
        id: r.id,
        text: r.text ?? "(no text)",
        similarity: r.similarity,
      }));
    },
    []
  );

  // ---- Delete: remove a single record by its numeric ID ----
  const remove = useCallback(async (id: number): Promise<void> => {
    // db.delete() removes the record from the "vectors" object store by key.
    await dbRef.current.delete(id);
  }, []);

  // ---- Clear: wipe every record from IndexedDB ----
  const clearAll = useCallback(async (): Promise<void> => {
    const idb = await dbRef.current.dbPromise;
    const tx = idb.transaction("vectors", "readwrite");
    await tx.objectStore("vectors").clear();
    await tx.done;
  }, []);

  // ---- List: read all stored records (text + id only) ----
  const listAll = useCallback(async (): Promise<VectorRecord[]> => {
    const idb = await dbRef.current.dbPromise;
    const tx = idb.transaction("vectors", "readonly");
    const all = await tx.objectStore("vectors").getAll();
    return all.map((r: any) => ({
      id: r.id,
      text: r.text ?? "(no text)",
    }));
  }, []);

  return { db: dbRef, ready, loading, insert, query, remove, clearAll, listAll };
}

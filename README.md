# EntityDB Playground

A Next.js app for experimenting with [EntityDB](https://github.com/babycommando/entity-db) — an in-browser vector database that wraps IndexedDB and Transformers.js.

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## What You Can Do

| Action | Description |
|--------|-------------|
| **Insert** | Type any sentence — EntityDB generates a 384-dim vector embedding using the Xenova/all-MiniLM-L6-v2 model (runs in-browser via WASM) and stores it in IndexedDB. |
| **Bulk Insert** | Load 10 sample sentences to quickly populate the database. |
| **Query** | Enter a search phrase. EntityDB embeds your query and returns stored records ranked by cosine similarity. |
| **Delete** | Remove a record by its numeric ID. |
| **Clear All** | Wipe every record from IndexedDB. |

## Key Concepts

- **Everything runs in the browser.** There's no server-side vector processing. The ML model loads and executes client-side via Transformers.js + WebAssembly.
- **Data persists in IndexedDB.** Refresh the page and your records are still there (same origin).
- **First insert is slow.** The model (~30MB) needs to download and initialize on the first embedding call. Subsequent operations are much faster.

## Next.js Configuration

The `next.config.ts` includes webpack aliases to disable `onnxruntime-node` and `sharp` — these are Node-only packages that Transformers.js tries to load but aren't needed in the browser:

```ts
webpack: (config) => {
  config.resolve.alias = {
    ...config.resolve.alias,
    "onnxruntime-node$": false,
    "sharp$": false,
  };
  return config;
},
```

## Tech Stack

- Next.js (App Router)
- Tailwind CSS
- [@babycommando/entity-db](https://www.npmjs.com/package/@babycommando/entity-db)
- Transformers.js (Xenova/all-MiniLM-L6-v2)

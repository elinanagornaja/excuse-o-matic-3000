// A tiny static file server for the public/ folder.
// Run with: bun run start   (builds src/app.ts, then serves on http://localhost:3000)

import { join, normalize } from "node:path";

const PUBLIC_DIR = join(import.meta.dir, "public");
const PORT = Number(process.env.PORT ?? 3000);

Bun.serve({
  port: PORT,
  async fetch(req) {
    const { pathname } = new URL(req.url);
    const requested = pathname === "/" ? "/index.html" : pathname;

    let filePath: string;
    try {
      filePath = normalize(join(PUBLIC_DIR, decodeURIComponent(requested)));
    } catch {
      return new Response("Bad request", { status: 400 });
    }

    // Stop requests like /../secret from escaping the public folder.
    if (!filePath.startsWith(PUBLIC_DIR)) {
      return new Response("Forbidden", { status: 403 });
    }

    const file = Bun.file(filePath);
    if (!(await file.exists())) {
      return new Response("Not found", { status: 404 });
    }
    return new Response(file);
  },
});

console.log(`🤖 Excuse-O-Matic 3000 is running at http://localhost:${PORT}`);

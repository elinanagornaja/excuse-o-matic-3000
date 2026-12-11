// PreToolUse hook: appends every tool call to one JSON Lines file per tool
// under .claude/tool-logs/, e.g. Bash.jsonl, Edit.jsonl.
// Receives the hook payload as JSON on stdin. Always exits 0 so it never blocks a tool call.

import { appendFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const projectDir = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const logDir = join(projectDir, ".claude", "tool-logs");

try {
  const input = JSON.parse(await Bun.stdin.text());
  const toolName = String(input.tool_name ?? "unknown").replace(/[^\w-]/g, "_");
  mkdirSync(logDir, { recursive: true });
  const entry = {
    timestamp: new Date().toISOString(),
    session_id: input.session_id,
    tool_name: input.tool_name,
    tool_input: input.tool_input,
  };
  appendFileSync(join(logDir, `${toolName}.jsonl`), JSON.stringify(entry) + "\n");
} catch (err) {
  // Logging must never break the session.
  console.error(`log-tool-call: ${err instanceof Error ? err.message : String(err)}`);
}

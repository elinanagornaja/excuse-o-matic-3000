// PreToolUse hook: blocks reads of credential files by exiting with code 2.
// Read, Grep and Glob are checked on their path/pattern fields; Bash is checked on its command text.
// Edit and Write are not checked, since they don't read the file's existing contents for the user.

const CREDENTIAL_NAME =
  /^(\.env(\..+)?|\.credentials\.json|credentials(\.json)?|.+\.credentials(\.json)?|\.npmrc|\.netrc|id_rsa|id_ed25519|.+\.pem)$/;
const EXAMPLE_SUFFIX = /\.(example|sample|template)$/;
const READ_TOOLS = new Set(["Read", "Grep", "Glob"]);
const MESSAGE = "Reading credentials files is blocked by project policy.";

function isCredentialToken(token: string): boolean {
  const base = token.split(/[\\/]/).pop() ?? "";
  return CREDENTIAL_NAME.test(base) && !EXAMPLE_SUFFIX.test(base);
}

function mentionsCredential(text: string): boolean {
  return text.split(/[\s"'=|;&<>()`]+/).some(isCredentialToken);
}

try {
  const input = JSON.parse(await Bun.stdin.text());
  const toolName = String(input.tool_name ?? "");
  const toolInput = input.tool_input ?? {};

  let blocked = false;
  if (READ_TOOLS.has(toolName)) {
    blocked = [toolInput.file_path, toolInput.path, toolInput.glob, toolInput.pattern]
      .filter((v): v is string => typeof v === "string")
      .some(mentionsCredential);
  } else if (toolName === "Bash" && typeof toolInput.command === "string") {
    blocked = mentionsCredential(toolInput.command);
  }

  if (blocked) {
    console.error(MESSAGE);
    process.exit(2);
  }
} catch (err) {
  // Fail closed: if the hook can't read its input, don't let the call through.
  console.error(`block-credentials: could not parse hook input (${err instanceof Error ? err.message : String(err)})`);
  process.exit(2);
}

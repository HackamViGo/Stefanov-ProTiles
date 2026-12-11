import {
  checkShell,
  checkShellWrite,
  isProtected,
  gateEditAllowed,
  readStdin,
} from "./lib/rules.mjs";

let input;
try {
  input = await readStdin();
} catch (error) {
  // WHY: exit 2 blocks the tool call; a guard that cannot read its input
  // must not let the call through (ADR-0024).
  console.error(`Blocked by repo guard: ${error.message}`);
  process.exit(2);
}
const tool = String(input.tool_name || "");
const ti = input.tool_input || {};
let why = null;

// The lead may edit owner documents (SPEC, ADRs, agent docs); only gate
// files need ALLOW_GATE_EDIT=1.
if (tool === "Bash") {
  const cmd = String(ti.command || "");
  why =
    checkShell(cmd) ||
    checkShellWrite(cmd, { ownerDocs: false, gateFiles: !gateEditAllowed() });
} else if (/^(Write|Edit|MultiEdit)$/.test(tool)) {
  const p = ti.file_path || ti.path || "";
  if (p && isProtected(p) && !gateEditAllowed())
    why = `${p} is a protected gate file (ALLOW_GATE_EDIT=1 is owner-only)`;
} else if (tool.startsWith("mcp__")) {
  if (
    /merge_pull_request|delete_branch|delete_repository|delete_file|update_pull_request_branch/i.test(
      tool,
    )
  )
    why =
      "merging PRs and deleting branches/files via GitHub MCP is owner-only";
  if (
    /push_files|create_or_update_file/i.test(tool) &&
    /(^|["':\s])(refs\/heads\/)?main$|"branch"\s*:\s*"main"/.test(
      JSON.stringify(ti),
    )
  )
    why = "writing to main via GitHub MCP is forbidden";
}

if (why) {
  console.error(`Blocked by repo guard: ${why}`);
  process.exit(2);
}

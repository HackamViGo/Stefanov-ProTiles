import { spawnSync } from "node:child_process";
import { readStdin } from "./lib/rules.mjs";
const input = await readStdin();
if (input.status && input.status !== "completed") process.exit(0);
const r = spawnSync("pnpm", ["run", "--silent", "check:stop"], {
  encoding: "utf8",
  timeout: 110_000,
  shell: false,
});
if (r.status === 0) process.exit(0);
const out = `${r.stdout || ""}\n${r.stderr || ""}`
  .split("\n")
  .filter((l) => l.trim());
const shown = out.slice(0, 30).join("\n");
console.log(
  JSON.stringify({
    followup_message:
      "Quick checks failed. Fix these (do not edit gate files or add ignores without an inline WHY):\n" +
      shown +
      (out.length > 30 ? `\n... ${out.length - 30} more lines` : ""),
  }),
);

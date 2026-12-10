import {
  checkShell,
  checkShellWrite,
  gateEditAllowed,
  readStdin,
} from "./lib/rules.mjs";

const input = await readStdin();
const cmd = String(input.command || "");
const why =
  checkShell(cmd) ||
  checkShellWrite(cmd, { ownerDocs: true, gateFiles: !gateEditAllowed() });
if (why) {
  console.log(
    JSON.stringify({
      permission: "deny",
      user_message: `Blocked: ${why}`,
      agent_message: `Blocked by repo guard: ${why}. Do not retry another way. Report it in your final message.`,
    }),
  );
  process.exit(2);
}
console.log(JSON.stringify({ permission: "allow" }));

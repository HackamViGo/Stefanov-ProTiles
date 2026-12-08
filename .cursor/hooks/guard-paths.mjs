import {
  gateEditAllowed,
  isOwnerDoc,
  isProtected,
  readStdin,
} from "./lib/rules.mjs";

const deny = (user_message, agent_message) => {
  console.log(
    JSON.stringify({ permission: "deny", user_message, agent_message }),
  );
  process.exit(2);
};

const input = await readStdin();
const ti = input.tool_input || {};
const target = ti.path || ti.file_path || ti.target_file || "";
if (target && isOwnerDoc(target)) {
  deny(
    `Blocked: ${target} is an owner document.`,
    `${target} is an owner document (spec, ADR or agent instructions). Agents never edit it, with or without ALLOW_GATE_EDIT. Stop and report the change you need; the orchestrator decides.`,
  );
}
if (target && isProtected(target) && !gateEditAllowed()) {
  deny(
    `Blocked: ${target} is a protected gate file.`,
    `${target} is a protected gate file. Do not edit it. If the task needs it, stop and report; the owner decides (gate-change issue + ADR).`,
  );
}
console.log(JSON.stringify({ permission: "allow" }));

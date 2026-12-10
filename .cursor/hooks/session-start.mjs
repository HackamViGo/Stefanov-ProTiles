import { readStdin } from "./lib/rules.mjs";
await readStdin();
console.log(
  JSON.stringify({
    additional_context:
      "Read AGENTS.md, .cursorrules and SPEC.md first. Gate files are protected. " +
      "Deviations from a rule need an inline WHY comment. After 3 failed checks, stop and report.",
  }),
);

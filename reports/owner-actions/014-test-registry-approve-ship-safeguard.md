---
kind: runbook
id: 014-test-registry-approve-ship-safeguard
title: "Owner action: approve ship and safeguard gate tests"
status: active
created: 2026-11-15
updated: 2026-11-15
owner: human
---

## Owner action: register GATE-SHIP-001 and GATE-SAFEGUARD-001 tests

Agents must not hand-edit `tests/manifest.lock.json` or `tests/manifest.lock.json.sig`.

Apply `009-ship-guard-git-bypass-regexes.md` and `010-agent-safeguard-path-patterns.md`, run `pnpm run hooks:install`, and confirm the two tests pass:

```bash
pnpm exec vitest run tests/gates/shipGuard.test.ts tests/gates/safeguardPaths.test.ts
```

`tests/gates/shipGuard.test.ts` must deny the six evasions (`-anm`, `+main`, `-c core.hooksPath`, `git config core.hooksPath`, `branch -D`, `push --delete`) and still deny `--no-verify` and `--force`, and allow `git status`. `tests/gates/safeguardPaths.test.ts` must import `REQUIRED_SAFEGUARD_PATHS` and `matchSafeguardPath`. If either file is not in the tree yet, wait — approving before they exist does not register them.

From the repo root. The script loads `.USER/test-registry-approve-key.txt` itself. Do not pass the key on the command line.

```bash
TEST_REGISTRY_APPROVE_REASON="GATE-SHIP-001/GATE-SAFEGUARD-001 negative ship evasions + safeguard path enumeration" pnpm run test:registry:approve
```

Then commit the updated `tests/manifest.lock.json` and `tests/manifest.lock.json.sig` when you choose to commit.

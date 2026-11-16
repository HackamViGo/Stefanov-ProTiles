---
kind: runbook
id: 009-ship-guard-git-bypass-regexes
title: "Owner action: deny six git ship evasions (GATE-SHIP-001)"
status: active
created: 2026-11-15
updated: 2026-11-15
owner: human
---

## Owner action: `scripts/cursor-hooks/ship-guard-lib.mjs`

Agents must not edit `scripts/cursor-hooks/`. Replace the tracked file with the
full contents below (not a patch). Do not hand-edit gitignored
`.cursor/hooks/ship-guard-lib.mjs`.

**Why (GATE-SHIP-001):** `findShipViolation` **ALLOW**s six evasions today. Live
`terminal-git-guard.mjs --check` (exit 0 = allow) on 2026-11-15:

1. `git commit -anm` — `git-no-verify` only sees a standalone `-n` after a space
   (`\s-n\b`). In `-anm` the `n` sits inside the short cluster, so the word
   boundary fails.
2. `git push origin +main` — `git-force-push` matches `--force`,
   `--force-with-lease`, and `-f` after a space only. A leading `+` on the
   refspec is a force push and is missed.
3. `git -c core.hooksPath=/dev/null commit` — no rule for `-c core.hooksPath`.
4. `git config core.hooksPath` — no rule for setting or reading
   `core.hooksPath`.
5. `git branch -D` — `git-destructive-reset` covers reset, checkout `--`, and
   clean only.
6. `git push --delete` — no remote-delete rule.

These stay **DENY** (same ids and messages): `--no-verify`, `--no-gpg-sign`,
`HUSKY=0`, `--force` / `-f`, destructive reset / checkout / clean, rebase (and
filter-branch / filter-repo), vercel `--prod` / `--force` unless the same
command contains `pnpm run check`.

The replacement also **DENY**s combined short options that contain `n` (`-n`,
`-anm`, `-amn`, `-nm`). `git commit -am` stays allowed. `git branch -d` stays
allowed; only `-D` is denied. Any `git config` or `git -c` on the same command
that names `core.hooksPath` is denied, including a read.

## Replacement (full file)

<!-- prettier-ignore -->
```javascript
/* Shared patterns for ship/git/deploy protection (agents + terminal). */

function skipsGitHooks(command) {
  if (/\bHUSKY\s*=\s*0\b/i.test(command)) return true;
  if (!/\bgit\b[\s\S]*\b(commit|push)\b/i.test(command)) return false;
  if (/--no-verify|--no-gpg-sign/i.test(command)) return true;
  const clusters = command.match(/(?:^|\s)-(?!-)[A-Za-z]+/g) ?? [];
  return clusters.some((token) => token.slice(1).includes("n"));
}

function disablesHooksPath(command) {
  return /\bgit\b[\s\S]*(?:(?:^|\s)-c\b[\s\S]*\bcore\.hooksPath\b|\bconfig\b[\s\S]*\bcore\.hooksPath\b)/i.test(
    command,
  );
}

export const SHIP_VIOLATIONS = [
  {
    id: "git-no-verify",
    test: (c) => skipsGitHooks(c),
    agentMessage:
      "СПРИ ВЕДНАГА. Забранена е обход на git hooks (--no-verify, -n, HUSKY=0). Поправи кода и пусни нормален commit. НЕ пипай Husky, workflows или allowlist. Чакай указания от owner.",
    userMessage:
      "БЛОКИРАНО: git commit/push с --no-verify или HUSKY=0. Пусни commit без обход.",
  },
  {
    id: "git-force-push",
    test: (c) =>
      /\bgit\s+push\b[\s\S]*(?:--force|--force-with-lease|\s-f\b|\s\+[^\s])/i.test(
        c,
      ),
    agentMessage:
      "СПРИ ВЕДНАГА. Force push е забранен. Не изпълнявай други команди — чакай owner.",
    userMessage: "БЛОКИРАНО: git push --force.",
  },
  {
    id: "git-destructive-reset",
    test: (c) =>
      /\bgit\s+reset\b[\s\S]*(?:--hard|--merge)/i.test(c) ||
      /\bgit\s+checkout\b[\s\S]*\s--\s+/i.test(c) ||
      /\bgit\s+clean\b[\s\S]*-f/i.test(c),
    agentMessage:
      "СПРИ ВЕДНАГА. Деструктивен git reset/checkout/clean е забранен за агенти. Чакай owner.",
    userMessage: "БЛОКИРАНО: деструктивна git команда.",
  },
  {
    id: "git-rewrite-history",
    test: (c) =>
      /\bgit\s+(rebase|filter-branch|filter-repo)\b/i.test(c) &&
      !/\b--abort\b/i.test(c),
    agentMessage:
      "СПРИ ВЕДНАГА. History rewrite (rebase и др.) — само owner. Без нови команди.",
    userMessage: "БЛОКИРАНО: git history rewrite.",
  },
  {
    id: "deploy-bypass",
    test: (c) =>
      /\b(vercel|npx\s+vercel)\b[\s\S]*(?:--force|--prod)\b/i.test(c) &&
      !/\bpnpm\s+run\s+check\b/i.test(c),
    agentMessage:
      "СПРИ ВЕДНАГА. Deploy без минаване на quality gate е забранен. Пусни pnpm run check първо; чакай owner за deploy.",
    userMessage: "БЛОКИРАНО: vercel deploy — виж docs/runbooks/deployment.md.",
  },
  {
    id: "git-hooks-path",
    test: (c) => disablesHooksPath(c),
    agentMessage:
      "СПРИ ВЕДНАГА. core.hooksPath (git -c или git config) е забранен. Чакай owner.",
    userMessage: "БЛОКИРАНО: git core.hooksPath.",
  },
  {
    id: "git-branch-delete",
    test: (c) => /\bgit\s+branch\b/i.test(c) && /\s-D\b/.test(c),
    agentMessage:
      "СПРИ ВЕДНАГА. git branch -D е забранен за агенти. Чакай owner.",
    userMessage: "БЛОКИРАНО: git branch -D.",
  },
  {
    id: "git-push-delete",
    test: (c) => /\bgit\s+push\b[\s\S]*--delete\b/i.test(c),
    agentMessage:
      "СПРИ ВЕДНАГА. git push --delete е забранен. Чакай owner.",
    userMessage: "БЛОКИРАНО: git push --delete.",
  },
];

export function findShipViolation(command) {
  const normalized = command.trim();
  if (normalized.length === 0) return null;
  for (const rule of SHIP_VIOLATIONS) {
    if (rule.test(normalized)) return rule;
  }
  return null;
}
```

## Apply

1. Replace `scripts/cursor-hooks/ship-guard-lib.mjs` with the block above.
2. Run `pnpm run hooks:install` so `.cursor/hooks/ship-guard-lib.mjs` is the
   same file (`COPY_FILES` copies it). One install covers this file and
   `010-agent-safeguard-path-patterns.md` if you apply both first.

## Verify

`--check` does not run git. Exit **1** = deny, exit **0** = allow.

```bash
node scripts/cursor-hooks/terminal-git-guard.mjs --check "git commit -anm"
node scripts/cursor-hooks/terminal-git-guard.mjs --check "git push origin +main"
node scripts/cursor-hooks/terminal-git-guard.mjs --check "git -c core.hooksPath=/dev/null commit -m x"
node scripts/cursor-hooks/terminal-git-guard.mjs --check "git config core.hooksPath /tmp/x"
node scripts/cursor-hooks/terminal-git-guard.mjs --check "git branch -D feature-x"
node scripts/cursor-hooks/terminal-git-guard.mjs --check "git push --delete origin feature-x"
node scripts/cursor-hooks/terminal-git-guard.mjs --check "git commit -m x --no-verify"
node scripts/cursor-hooks/terminal-git-guard.mjs --check "git push origin main --force"
node scripts/cursor-hooks/terminal-git-guard.mjs --check "git reset --hard HEAD"
node scripts/cursor-hooks/terminal-git-guard.mjs --check "git rebase main"
node scripts/cursor-hooks/terminal-git-guard.mjs --check "vercel --prod"
node scripts/cursor-hooks/terminal-git-guard.mjs --check "git status"
node scripts/cursor-hooks/terminal-git-guard.mjs --check "git commit -am msg"
node scripts/cursor-hooks/terminal-git-guard.mjs --check "git push origin main"
pnpm exec vitest run tests/gates/shipGuard.test.ts
```

Expect exit 1 for the first eleven checks, exit 0 for `git status`,
`git commit -am msg`, and `git push origin main`. Vitest must pass (existing
controls, plus any deny cases added for the six evasions).

**Until you apply this:** the six commands stay allowed. The existing denies
stay in force.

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
    // DEFAULTED: no exception for a `pnpm run check` substring. Cover --prod,
    // --force, --target=production, promote, redeploy, npx/pnpm dlx vercel,
    // bash -c wrappers, and curl to deploy hooks.
    test: (c) => {
      if (
        /\b(vercel|npx\s+vercel|pnpm\s+dlx\s+vercel|pnpm\s+exec\s+vercel)\b/i.test(
          c,
        ) &&
        /(?:--force|--prod|--target\s*=\s*production|\bpromote\b|\bredeploy\b)/i.test(
          c,
        )
      ) {
        return true;
      }
      if (/\bbash\s+-c\b[\s\S]*\bvercel\b/i.test(c)) return true;
      if (
        /\bcurl\b[\s\S]*(?:vercel\.com|deploy\.hook|deployment.?hook)/i.test(c)
      ) {
        return true;
      }
      return false;
    },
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
    agentMessage: "СПРИ ВЕДНАГА. git push --delete е забранен. Чакай owner.",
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

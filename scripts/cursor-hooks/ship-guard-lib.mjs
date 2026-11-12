/* Shared patterns for ship/git/deploy protection (agents + terminal). */

export const SHIP_VIOLATIONS = [
  {
    id: "git-no-verify",
    test: (c) =>
      /\bgit\b[\s\S]*\b(commit|push)\b[\s\S]*(?:--no-verify|\s-n\b|--no-gpg-sign)/i.test(
        c,
      ) || /\bHUSKY\s*=\s*0\b/i.test(c),
    agentMessage:
      "СПРИ ВЕДНАГА. Забранена е обход на git hooks (--no-verify, -n, HUSKY=0). Поправи кода и пусни нормален commit. НЕ пипай Husky, workflows или allowlist. Чакай указания от owner.",
    userMessage:
      "БЛОКИРАНО: git commit/push с --no-verify или HUSKY=0. Пусни commit без обход.",
  },
  {
    id: "git-force-push",
    test: (c) =>
      /\bgit\s+push\b[\s\S]*(?:--force|--force-with-lease|\s-f\b)/i.test(c),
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
];

export function findShipViolation(command) {
  const normalized = command.trim();
  if (normalized.length === 0) return null;
  for (const rule of SHIP_VIOLATIONS) {
    if (rule.test(normalized)) return rule;
  }
  return null;
}

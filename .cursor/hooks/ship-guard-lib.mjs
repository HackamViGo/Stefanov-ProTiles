/* Shared patterns for ship/git/deploy protection (agents + terminal). */

/**
 * Rough shell statement split. Enough to keep `rg -n pre-commit` in a later
 * statement from poisoning an earlier `git status` (and vice versa).
 */
function splitShellStatements(command) {
  return command
    .split(/(?:&&|\|\||;|\n)+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Strip leading ENV=value prefixes so `HUSKY=0 git …` / `FOO=1 git commit` parse. */
function stripLeadingEnvAssignments(statement) {
  return statement.replace(
    /^(?:[A-Za-z_][\w]*=(?:'[^']*'|"[^"]*"|[^\s]*)\s+)+/,
    "",
  );
}

/**
 * Whitespace tokenize; keep simple quoted spans as one token.
 * Agents rarely need nested quotes for the bypass patterns we care about.
 */
function tokenize(statement) {
  const tokens = [];
  const re = /(?:'[^']*'|"[^"]*"|\S+)/g;
  let match;
  while ((match = re.exec(statement)) !== null) {
    tokens.push(match[0]);
  }
  return tokens;
}

/**
 * Walk git global options; return { subcommand, argsFromSubcommand } or null.
 * Does not treat tokens inside `pre-commit` / `check:commit` as subcommands —
 * those never appear as standalone argv tokens after `git`.
 */
function parseGitInvocation(tokens) {
  const gitIndex = tokens.findIndex(
    (t) => t === "git" || /(?:^|\/)git$/.test(t),
  );
  if (gitIndex < 0) return null;

  const after = tokens.slice(gitIndex + 1);
  let i = 0;
  while (i < after.length) {
    const t = after[i];
    if (!t.startsWith("-")) {
      return {
        subcommand: t,
        argsFromSubcommand: after.slice(i),
      };
    }
    // Global opts that take a separate value argument
    if (
      t === "-C" ||
      t === "-c" ||
      t === "--git-dir" ||
      t === "--work-tree" ||
      t === "--namespace"
    ) {
      i += 2;
      continue;
    }
    i += 1;
  }
  return null;
}

function shortFlagClusterHasN(token) {
  // Match `-n`, `-an`, etc. Not long opts (`--no-verify` handled separately).
  if (!/^-[A-Za-z]+$/.test(token)) return false;
  return token.slice(1).includes("n");
}

function skipsGitHooks(command) {
  if (/\bHUSKY\s*=\s*0\b/i.test(command)) return true;

  for (const raw of splitShellStatements(command)) {
    const statement = stripLeadingEnvAssignments(raw);
    const parsed = parseGitInvocation(tokenize(statement));
    if (!parsed) continue;
    if (parsed.subcommand !== "commit" && parsed.subcommand !== "push") {
      continue;
    }
    const args = parsed.argsFromSubcommand;
    if (args.some((t) => t === "--no-verify" || t === "--no-gpg-sign")) {
      return true;
    }
    if (args.some((t) => shortFlagClusterHasN(t))) {
      return true;
    }
  }
  return false;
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
  {
    id: "cursor-hooks-installer",
    test: (c) =>
      /\bhooks:install\b/.test(c) || /\binstall-cursor-hooks\.mjs\b/.test(c),
    agentMessage:
      "СПРИ ВЕДНАГА. `hooks:install` и install-cursor-hooks са премахнати — `.cursor/hooks*` е tracked SSOT. Чакай owner.",
    userMessage: "БЛОКИРАНО: cursor hook installer.",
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

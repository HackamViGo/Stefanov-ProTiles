/**
 * @file docs/standards/testing.md — CLI to localize content-architecture violations by page scope.
 */

import { formatFindingsByScope } from "./audit/formatFindings";
import { scanContentArchitecture } from "./audit/scanContentArchitecture";
import { smokeSiteLoaders } from "./audit/smokeSiteLoaders";

const repoRoot = process.cwd();
const scopeFilter = process.argv.find((arg) => arg.startsWith("--scope="))?.split("=")[1];

try {
  smokeSiteLoaders();
  process.stdout.write("Loader smoke: OK\n");
} catch (error) {
  console.error("Loader smoke: FAIL");
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}

let findings = scanContentArchitecture(repoRoot);

if (scopeFilter !== undefined && scopeFilter !== "") {
  findings = findings.filter((finding) => finding.scopes.includes(scopeFilter));
}

process.stdout.write(`${formatFindingsByScope(findings)}\n`);

if (findings.length > 0) {
  process.exit(1);
}

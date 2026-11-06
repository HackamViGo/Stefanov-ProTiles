/**
 * @file CLI entry for design-token and CSS ownership audits.
 */

import { formatCssOwnershipFindings } from "./cssOwnershipTypes";
import { formatDesignTokenFindings } from "./designTokenTypes";
import { scanCssOwnership } from "./scanCssOwnership";
import { scanDesignTokens } from "./scanDesignTokens";

const root = process.cwd();
const tokenFindings = scanDesignTokens(root);
const ownershipFindings = scanCssOwnership(root);

process.stdout.write(`${formatDesignTokenFindings(tokenFindings)}\n\n`);
process.stdout.write(`${formatCssOwnershipFindings(ownershipFindings)}\n\n`);

const total = tokenFindings.length + ownershipFindings.length;
process.stdout.write(
  `Total unique findings: ${String(total)} (tokens ${String(tokenFindings.length)} + ownership ${String(ownershipFindings.length)})\n`,
);

if (total > 0) {
  process.exit(1);
}

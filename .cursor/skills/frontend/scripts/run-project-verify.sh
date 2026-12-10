#!/usr/bin/env bash
# Runs available project checks: check → else lint/arch/typecheck/build.
# Always use as the last automated step before manual review and commit approval.
set -euo pipefail

ROOT="${1:-.}"
cd "$ROOT"

echo "== project verify in $(pwd) =="

if [[ ! -f package.json ]]; then
  echo "SKIP: no package.json"
  exit 0
fi

run_pnpm_script() {
  local script="$1"
  if node -e "const p=require('./package.json'); process.exit(p.scripts&&p.scripts['$script']?0:1)"; then
    echo "RUN: pnpm run $script"
    pnpm run "$script"
  else
    echo "SKIP: no pnpm script '$script'"
    return 0
  fi
}

if node -e "const p=require('./package.json'); process.exit(p.scripts&&p.scripts['check:commit']?0:1)"; then
  pnpm run check:commit
  echo "RESULT: pnpm run check:commit finished"
  exit 0
fi

# Fallback chain — fail if any existing script fails
status=0
for s in typecheck lint arch build; do
  if node -e "const p=require('./package.json'); process.exit(p.scripts&&p.scripts['$s']?0:1)"; then
    echo "RUN: pnpm run $s"
    pnpm run "$s" || status=1
  else
    echo "SKIP: no pnpm script '$s'"
  fi
done

if [[ "$status" -ne 0 ]]; then
  echo "RESULT: one or more verify scripts failed"
  exit 1
fi
echo "RESULT: available verify scripts passed (or none defined)"
exit 0

#!/usr/bin/env bash
# Стартира наличните проектни проверки: check → иначе lint/arch/typecheck/build.
# Ползвай винаги като последна автоматична стъпка преди ръчния преглед и commit approval.
set -euo pipefail

ROOT="${1:-.}"
cd "$ROOT"

echo "== project verify in $(pwd) =="

if [[ ! -f package.json ]]; then
  echo "SKIP: no package.json"
  exit 0
fi

run_npm() {
  local script="$1"
  if node -e "const p=require('./package.json'); process.exit(p.scripts&&p.scripts['$script']?0:1)"; then
    echo "RUN: npm run $script"
    npm run "$script"
  else
    echo "SKIP: no npm script '$script'"
    return 0
  fi
}

if node -e "const p=require('./package.json'); process.exit(p.scripts&&p.scripts.check?0:1)"; then
  npm run check
  echo "RESULT: npm run check finished"
  exit 0
fi

# Fallback chain — fail if any existing script fails
status=0
for s in typecheck lint arch build; do
  if node -e "const p=require('./package.json'); process.exit(p.scripts&&p.scripts['$s']?0:1)"; then
    echo "RUN: npm run $s"
    npm run "$s" || status=1
  else
    echo "SKIP: no npm script '$s'"
  fi
done

if [[ "$status" -ne 0 ]]; then
  echo "RESULT: one or more verify scripts failed"
  exit 1
fi
echo "RESULT: available verify scripts passed (or none defined)"
exit 0

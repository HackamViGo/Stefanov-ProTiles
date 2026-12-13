#!/usr/bin/env bash
# Verifies expected Atomic Design + Data/Logic/UI folders at the repo root.
# Use at the start of write/audit and before closing the last todo.
set -euo pipefail

ROOT="${1:-.}"
cd "$ROOT"

missing=0
warn() { echo "MISSING: $1"; missing=1; }
ok() { echo "OK: $1"; }

echo "== structure check in $(pwd) =="

for d in \
  content \
  src/app \
  src/ui/components/atoms \
  src/ui/components/molecules \
  src/ui/components/organisms \
  src/ui/components/templates \
  src/logic \
  src/contracts \
  src/ui/hooks \
  src/ui/CSS
do
  if [[ -d "$d" ]]; then ok "$d"; else warn "$d"; fi
done

if [[ "$missing" -ne 0 ]]; then
  echo "RESULT: structure incomplete"
  exit 1
fi
echo "RESULT: core folders present"
exit 0

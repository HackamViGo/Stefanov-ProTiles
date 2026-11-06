#!/usr/bin/env bash
# Проверява очакваната Atomic Design + Data/Logic/UI структура в корена на проекта.
# Ползвай в началото на write/audit и преди да затвориш todo.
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
  src/components/atoms \
  src/components/molecules \
  src/components/organisms \
  src/components/templates \
  src/site \
  src/contracts \
  src/hooks \
  src/theme
do
  if [[ -d "$d" ]]; then ok "$d"; else warn "$d"; fi
done

# Soft alternatives (some repos name differently)
if [[ ! -d content ]] && [[ -d src/content ]]; then ok "src/content (alt Data)"; fi
if [[ ! -d src/site ]] && [[ -d src/lib ]]; then echo "NOTE: no src/site — found src/lib (verify Logic home manually)"; fi

if [[ "$missing" -ne 0 ]]; then
  echo "RESULT: structure incomplete"
  exit 1
fi
echo "RESULT: core folders present"
exit 0

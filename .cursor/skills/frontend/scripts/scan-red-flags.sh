#!/usr/bin/env bash
# Сканира антипатерни: PageBody, кирилица в components, barrels, theme/*.ts, UI→fs/content, дебели page/layout.
# Ползвай в audit и като част от последната проверка при write.
#
# Нарочно има ЕДИН кодов път (grep -E). Преди имаше rg клон и grep клон; fallback-ът мълчаливо
# пропускаше barrel и fs/content проверките и скриптът казваше „no red flags“ при реални нарушения.
# Скриптът не вижда как изглежда страницата — за това е reference/workflows/visual-check.md.
set -euo pipefail

ROOT="${1:-.}"
cd "$ROOT"

# Лимити за page/layout в редове (wc -l). Трябва да съвпадат с матрицата в ARCHITECTURE.md.
PAGE_MAX=25
LAYOUT_MAX=40

hits=0
flag() { echo "FLAG: $1"; hits=$((hits + 1)); }

# find_in PATTERN PATH... — печата до 50 съвпадения в .ts/.tsx; връща 0, ако има поне едно.
# Липсваща папка не е грешка (grep мълчи, резултатът е празен).
find_in() {
  local pattern="$1"; shift
  local out
  out=$(LC_ALL=C grep -RInE --include='*.ts' --include='*.tsx' -e "$pattern" "$@" 2>/dev/null || true)
  [[ -n "$out" ]] || return 1
  printf '%s\n' "$out" | sed -n '1,50p'
}

# Кирилица като UTF-8 байтове (U+0400–U+04FF = D0..D3 + продължаващ байт): работи с всеки grep и без locale.
CYRILLIC=$'[\xD0-\xD3][\x80-\xBF]'

echo "== red-flag scan in $(pwd) =="

COMP="src/ui/components"
if [[ ! -d "$COMP" ]]; then
  echo "SKIP: no src/ui/components"
  exit 0
fi

if find_in 'PageBody' "$COMP/organisms"; then
  flag "PageBody under organisms/"
fi

if find_in "$CYRILLIC" "$COMP"; then
  flag "Cyrillic text inside components"
fi

barrels=$(find "$COMP" \( -name 'index.ts' -o -name 'index.tsx' \) 2>/dev/null | sed -n '1,50p' || true)
if [[ -n "$barrels" ]]; then
  echo "$barrels"
  flag "barrel index.* under components"
fi

if find_in "from ['\"]fs['\"]|from ['\"]node:fs|from ['\"].*content/" "$COMP" src/ui/hooks; then
  flag "UI/hooks importing fs or content"
fi

if find_in "process\\.env" "$COMP"; then
  flag "process.env inside components (move to Logic / page door)"
fi

if find_in "from ['\"].*[/]logic[/]|from ['\"]src/logic|from ['\"].*logic/" "$COMP" src/ui/hooks; then
  flag "UI/hooks importing src/logic (use props or src/contracts)"
fi

# CSS/ = само стилове и токени
if [[ -d src/ui/CSS ]]; then
  theme_ts=$(find src/ui/CSS -type f \( -name '*.ts' -o -name '*.tsx' \) ! -name '*.d.ts' 2>/dev/null | sed -n '1,50p' || true)
  if [[ -n "$theme_ts" ]]; then
    echo "$theme_ts"
    flag ".ts/.tsx under src/ui/CSS (expect CSS/tokens only)"
  fi
fi

# дебели page/layout
if [[ -d src/app ]]; then
  while IFS= read -r f; do
    lines=$(wc -l < "$f" | tr -d ' ')
    max=$PAGE_MAX
    [[ "$(basename "$f")" == "layout.tsx" ]] && max=$LAYOUT_MAX
    if [[ "$lines" -gt "$max" ]]; then
      echo "FAT page? $f ($lines lines, max $max)"
      hits=$((hits + 1))
    fi
  done < <(find src/app -type f \( -name 'page.tsx' -o -name 'layout.tsx' \) 2>/dev/null)
fi

if [[ "$hits" -gt 0 ]]; then
  echo "RESULT: $hits flag group(s) — investigate to root cause"
  exit 1
fi
echo "RESULT: no red flags matched"
exit 0

#!/usr/bin/env bash
# LIVE FINDER: no index — always scans the tree (cannot go stale).
set -euo pipefail
if [[ $# -lt 1 ]]; then
  echo "usage: find-existing.sh KEYWORD" >&2
  exit 1
fi
KW="$1"
ROOT="$(cd "$(dirname "$0")/../../../.." && pwd)"
shopt -s globstar nullglob

level_for() {
  case "$1" in
    */atoms/*) echo "Atom" ;;
    */molecules/*) echo "Molecule" ;;
    */organisms/*) echo "Organism" ;;
    */templates/*) echo "Template" ;;
    */hooks/*) echo "Hook" ;;
    */logic/*) echo "Logic" ;;
    */content/*) echo "Data" ;;
    */CSS/*) echo "CSS" ;;
    *) echo "?" ;;
  esac
}

while IFS= read -r -d '' f; do
  line="$(basename "$f")"
  printf '%s | %s | %s\n' "$f" "$(level_for "$f")" "$line"
done < <(find "$ROOT/src/ui/components" -type f \( -iname "*${KW}*" \) -print0 2>/dev/null)

while IFS= read -r hit; do
  [[ -z "$hit" ]] && continue
  file="${hit%%:*}"
  rest="${hit#*:}"
  line="${rest#*:}"
  printf '%s | CSS | %s\n' "$file" "$line"
done < <(rg -n -i --no-heading -m 1 "${KW}" "$ROOT/src/ui/CSS" 2>/dev/null || true)

while IFS= read -r hit; do
  [[ -z "$hit" ]] && continue
  file="${hit%%:*}"
  rest="${hit#*:}"
  line="${rest#*:}"
  printf '%s | Logic | %s\n' "$file" "$line"
done < <(rg -n -i --no-heading -m 1 "${KW}" "$ROOT/src/logic" 2>/dev/null || true)

while IFS= read -r -d '' f; do
  line="$(basename "$f")"
  printf '%s | Hook | %s\n' "$f" "$line"
done < <(find "$ROOT/src/ui/hooks" -type f \( -iname "*${KW}*" \) -print0 2>/dev/null)

while IFS= read -r hit; do
  [[ -z "$hit" ]] && continue
  file="${hit%%:*}"
  rest="${hit#*:}"
  line="${rest#*:}"
  printf '%s | Data | %s\n' "$file" "$line"
done < <(rg -n -i --no-heading -m 1 "${KW}" "$ROOT/content" 2>/dev/null || true)
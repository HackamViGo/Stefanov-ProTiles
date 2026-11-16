#!/usr/bin/env bash
# final-verify.sh — compare worktree gate + baseline; print ЗЕЛЕНО or ЧЕРВЕНО.
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
BASELINE="${BASELINE_JSON:-/tmp/baseline.json}"
LOG="${FINAL_VERIFY_LOG:-/tmp/final-verify-check.log}"
REASONS=()

cd "$REPO_ROOT"

echo "=== final-verify: repo=$REPO_ROOT ==="
echo "=== baseline=$BASELINE ==="

if [[ ! -f "$BASELINE" ]]; then
  echo "ЧЕРВЕНО: missing baseline $BASELINE"
  exit 1
fi

# 1) Run full check (may ENV-block on e2e browsers)
set +e
pnpm run check >"$LOG" 2>&1
CHECK_EXIT=$?
set -e
echo "check_exit=$CHECK_EXIT"
echo "check_log=$LOG"

# 2) Compare counts to baseline
python3 - "$BASELINE" "$REPO_ROOT" <<'PY'
import json, re, sys
from pathlib import Path
baseline = json.loads(Path(sys.argv[1]).read_text())
root = Path(sys.argv[2])

def count_tests(root: Path):
  files = list(root.glob("tests/**/*.test.ts"))
  it = expect = skip = only = 0
  for p in files:
    text = p.read_text(errors="ignore")
    it += len(re.findall(r"\b(?:it|test)\s*\(", text))
    expect += len(re.findall(r"\bexpect\s*\(", text))
    skip += len(re.findall(r"\b(?:it|test|describe)\.skip\b", text))
    only += len(re.findall(r"\b(?:it|test|describe)\.only\b", text))
  return {
    "testFiles": len(files),
    "itOrTestCalls": it,
    "expectCalls": expect,
    "skip": skip,
    "only": only,
  }

cur = count_tests(root)
b = baseline["tests"]
reasons = []
if cur["testFiles"] < b["testFiles"]:
  reasons.append(f"testFiles {cur['testFiles']} < baseline {b['testFiles']}")
if cur["itOrTestCalls"] < b["itOrTestCalls"]:
  reasons.append(
    f"itOrTestCalls {cur['itOrTestCalls']} < baseline {b['itOrTestCalls']}"
  )
if cur["expectCalls"] < b["expectCalls"]:
  reasons.append(
    f"expectCalls {cur['expectCalls']} < baseline {b['expectCalls']}"
  )
if cur["skip"] > 0 or cur["only"] > 0:
  reasons.append(f"skip/only present skip={cur['skip']} only={cur['only']}")

# jscpd thresholds must not weaken past owner lock 3/60/0
jscpd = json.loads((root / ".jscpd.json").read_text())
if jscpd.get("minLines") != 3 or jscpd.get("minTokens") != 60 or jscpd.get("threshold") != 0:
  reasons.append(f"jscpd not 3/60/0: {jscpd.get('minLines')}/{jscpd.get('minTokens')}/{jscpd.get('threshold')}")

# prettierignore must not grow beyond baseline without note (exact compare soft)
def prettier_entries(text: str) -> set[str]:
  out = set()
  for ln in text.splitlines():
    s = ln.strip()
    if not s or s.startswith("#"):
      continue
    out.add(s)
  return out

pre_now = prettier_entries((root / ".prettierignore").read_text())
pre_base = set(baseline.get("prettierignore", []))
extra = sorted(pre_now - pre_base)
if extra:
  reasons.append(f"prettierignore extras vs baseline: {extra}")

out = {"currentTests": cur, "reasons": reasons}
Path("/tmp/final-verify-compare.json").write_text(json.dumps(out, indent=2) + "\n")
print(json.dumps(out, indent=2))
if reasons:
  sys.exit(2)
PY
COMPARE_EXIT=$?

# 3) Assertion-floor script present (manifest lock removed)
echo "=== test assertion floor ==="
test -f scripts/check-test-assertion-floor.ts && echo "check-test-assertion-floor: present" || echo "MISSING"
test ! -f tests/manifest.lock.json && echo "manifest.lock: absent (expected)" || echo "manifest.lock still present"

# 4) Protected / safeguard-ish paths changed vs b6366eb
echo "=== safeguard-ish paths vs b6366eb ==="
git diff --name-only b6366eb -- \
  scripts/gates \
  scripts/bypass-allowlist.json \
  .husky \
  .github/workflows \
  scripts/cursor-hooks \
  .jscpd.json \
  package.json \
  knip.jsonc \
  .dependency-cruiser.cjs \
  || true

# 5) Verdict
if [[ "$CHECK_EXIT" -eq 0 && "$COMPARE_EXIT" -eq 0 ]]; then
  echo "ЗЕЛЕНО"
  exit 0
fi

echo "ЧЕРВЕНО"
echo "reasons: check_exit=$CHECK_EXIT compare_exit=$COMPARE_EXIT"
if grep -qi 'browser\|playwright\|executable doesn' "$LOG"; then
  echo "ENV-БЛОКЕР: пълен check не е изпълним тук поради липса на браузър"
fi
exit 1

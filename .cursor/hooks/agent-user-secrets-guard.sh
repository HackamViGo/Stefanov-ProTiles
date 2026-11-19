#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"
MODE="${1:-preToolUse}"
exec node ".cursor/hooks/agent-user-secrets-guard.mjs" "$MODE"

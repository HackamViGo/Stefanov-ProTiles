#!/usr/bin/env bash
# Owner-only toggle for agent Cursor hooks (ship/git hooks stay on via merge).
# Usage: owner-hooks.sh start hooks | stop hooks | status
# Short cmds (after sync to .USER/ + ~/.bash_aliases): pt start | pt stop | pt status

set -euo pipefail

readonly KEY_REL=".USER/owner-hooks-key.txt"
readonly MARKER_REL=".cursor/.hooks-owner-disabled"
readonly MERGE="node scripts/archive/cursor-hooks/merge-cursor-hooks.mjs"

log() {
  printf '%s\n' "$*" >&2
}

die() {
  log "owner-hooks: $*"
  exit 1
}

find_repo_root() {
  local dir
  dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
  while [[ "$dir" != "/" ]]; do
    if [[ -f "$dir/package.json" && -d "$dir/.cursor" ]]; then
      printf '%s\n' "$dir"
      return 0
    fi
    dir="$(dirname "$dir")"
  done
  die "could not find repo root (package.json + .cursor)"
}

require_owner_terminal() {
  if [[ ! -t 0 ]] || [[ ! -t 1 ]]; then
    die "interactive owner terminal required (refusing non-TTY invocation)"
  fi

  local root="$1"
  local keyfile="$root/$KEY_REL"
  [[ -f "$keyfile" ]] || die "missing $KEY_REL — create owner key first"

  local owner
  owner="$(stat -c '%U' "$keyfile" 2>/dev/null || true)"
  if [[ -z "$owner" ]]; then
    owner="$(stat -f '%Su' "$keyfile" 2>/dev/null || true)"
  fi
  [[ -n "$owner" ]] || die "could not resolve owner of key file"
  [[ "$(whoami)" == "$owner" ]] || die "current user is not the owner of $KEY_REL"
}

confirm_phrase() {
  local expected="$1"
  local typed
  printf 'Type %s: ' "$expected" >&2
  IFS= read -r typed || die "read failed"
  [[ "$typed" == "$expected" ]] || die "confirmation phrase did not match"
}

parse_action() {
  local a="${1:-}"
  local b="${2:-}"
  case "$a" in
  start)
    [[ "$b" == "hooks" ]] && printf '%s\n' start && return 0
    ;;
  stop)
    [[ "$b" == "hooks" ]] && printf '%s\n' stop && return 0
    ;;
  start-hooks)
    printf '%s\n' start && return 0
    ;;
  stop-hooks)
    printf '%s\n' stop && return 0
    ;;
  status)
    printf '%s\n' status && return 0
    ;;
  install)
    [[ "$b" == "hooks" ]] && printf '%s\n' install && return 0
    ;;
  esac
  return 1
}

usage() {
  cat >&2 <<'EOF'
owner-hooks — agent Cursor hooks toggle (ship/git guard always on)

  owner-hooks.sh start hooks    Enable agent hooks (safeguard + stop validation)
  owner-hooks.sh stop hooks     Disable agent hooks only
  owner-hooks.sh status         Agent hooks on/off; ship guard always merged
  owner-hooks.sh install hooks  Re-merge .cursor/hooks.json from archived manifests

Ship protection (--no-verify, force push, etc.) is NOT disabled by stop hooks.
Reload Cursor after toggle if hooks do not refresh.
EOF
}

run_merge() {
  local root="$1"
  local extra="${2:-}"
  (cd "$root" && node scripts/archive/cursor-hooks/merge-cursor-hooks.mjs $extra)
}

hooks_status() {
  local root="$1"
  if [[ -f "$root/$MARKER_REL" ]]; then
    log "agent hooks: OFF (owner-disabled)"
    log "ship hooks: ON (merged into .cursor/hooks.json)"
    exit 0
  fi
  log "agent hooks: ON"
  log "ship hooks: ON"
  exit 0
}

stop_hooks() {
  local root="$1"
  local marker="$root/$MARKER_REL"

  if [[ -f "$marker" ]]; then
    log "agent hooks already off"
    exit 0
  fi

  confirm_phrase "STOP"

  printf '%s\n' "$(date -u +"%Y-%m-%dT%H:%M:%SZ")" >"$marker"
  (cd "$root" && node scripts/archive/cursor-hooks/merge-cursor-hooks.mjs --agent-off)
  log "agent hooks stopped — ship git/deploy guard still active"
  log "restart or reload Cursor if agents still hit old hooks"
}

start_hooks() {
  local root="$1"
  local marker="$root/$MARKER_REL"

  if [[ ! -f "$marker" ]]; then
    log "agent hooks already on"
    run_merge "$root"
    exit 0
  fi

  confirm_phrase "START"

  rm -f "$marker"
  run_merge "$root"
  log "agent hooks started"
  log "restart or reload Cursor if hooks do not resume"
}

main() {
  local action
  action="$(parse_action "${1:-}" "${2:-}")" || {
    usage
    exit 1
  }

  local root
  root="$(find_repo_root)"

  if [[ "$action" == "status" ]]; then
    require_owner_terminal "$root"
    hooks_status "$root"
  fi

  if [[ "$action" == "install" ]]; then
    require_owner_terminal "$root"
    run_merge "$root"
    exit 0
  fi

  require_owner_terminal "$root"

  if [[ "$action" == "stop" ]]; then
    stop_hooks "$root"
  elif [[ "$action" == "start" ]]; then
    start_hooks "$root"
  fi
}

main "$@"

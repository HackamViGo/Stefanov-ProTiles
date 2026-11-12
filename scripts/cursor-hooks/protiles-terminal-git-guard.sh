#!/usr/bin/env bash
# Source from ~/.bash_aliases after _protiles_in_repo is defined.
# Wraps `git` in the ProTiles repo to block hook bypass (owner terminal).

_protiles_repo="${_protiles_repo:-/devtools/Projects/Stefanov-ProTiles}"
_protiles_ship_guard_node="${_protiles_repo}/scripts/cursor-hooks/terminal-git-guard.mjs"

protiles__git_is_dangerous() {
  local cmdline="$*"
  node "$_protiles_ship_guard_node" --check "$cmdline"
}

git() {
  if _protiles_in_repo 2>/dev/null; then
    if ! protiles__git_is_dangerous git "$@"; then
      return 1
    fi
  fi
  command git "$@"
}

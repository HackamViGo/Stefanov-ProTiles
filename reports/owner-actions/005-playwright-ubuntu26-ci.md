---
kind: runbook
id: owner-action-playwright-ubuntu26-ci
title: "Owner action: Playwright CI on Ubuntu 26.04 (resolved in deps)"
status: active
created: 2026-11-14
updated: 2026-11-14
owner: human
---

## Playwright CI on Ubuntu 26.04

## Cause

GitHub `ubuntu-latest` is Ubuntu **26.04**. `@playwright/test@1.55.1` cannot install Chromium for `ubuntu26.04-x64`, so `pnpm run test:e2e:install` fails.

## Fix already applied (no workflow edit)

- `@playwright/test` → **1.65.1** (26.04 support since 1.61.0)
- Lockfile / `pnpm-workspace.yaml` / `docs/standards/tech-stack.md` updated
- Local e2e: 20 passed

## Optional workflow stopgap (safeguard — owner only)

If you must keep an older Playwright: in `.github/workflows/quality-gate.yml` set `runs-on: ubuntu-24.04`. Prefer the dependency bump above.

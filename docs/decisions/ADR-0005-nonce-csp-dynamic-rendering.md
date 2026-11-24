---
kind: decision
id: ADR-0005
title: "Per-request CSP nonces via proxy — all public routes dynamic"
status: deprecated
created: 2026-11-14
updated: 2026-11-14
owner: human
related:
  - ../standards/decisions.md
  - ADR-0003-src-layer-architecture.md
  - ../../SECURITY.md
  - ../../ARCHITECTURE.md
  - ../standards/testing.md
---

DEPRECATED - DO NOT USE AS A SOURCE OF TRUTH. Current rules: ARCHITECTURE.md.

## Per-request CSP nonces via proxy — all public routes dynamic

## Context

A static CSP hash for the theme boot script in `next.config.ts` disabled
`'unsafe-inline'` while Next.js still emits other inline scripts (Flight /
bootstrap). Browsers blocked those scripts, React never hydrated, and
interactive UI (theme, mobile nav, calculator, inquiry) was dead despite correct
SSR HTML.

The owner chose a **nonce-based** Content-Security-Policy over restoring
`'unsafe-inline'` without a hash.

## Decision

1. **`src/proxy.ts`** generates a fresh nonce (base64 of 16 random bytes) per
   matched request, builds the CSP via
   **`src/logic/site/buildContentSecurityPolicy`**, and sets
   `Content-Security-Policy` plus `x-nonce` on the request (so Next applies the
   nonce to framework scripts) and on the response.
2. **`ThemeBootInlineScript`** reads `x-nonce` with `headers()` and sets the
   `nonce` attribute on the theme boot inline script.
3. **`next.config.ts`** keeps frame denial, nosniff, referrer, permissions, and
   `poweredByHeader: false`. It no longer sets CSP or a theme-boot hash.
4. **Rendering:** every public HTML route is **dynamically rendered** because
   nonces are per-request. Static CDN HTML caching for marketing pages is
   intentionally sacrificed. The previous “static/SSG except calculator”
   contract is superseded for HTML documents.

`style-src 'self' 'unsafe-inline'` remains an accepted exception (Motion / React
inline `style` attributes cannot carry nonces). See
[SECURITY.md](../../SECURITY.md).

## Consequences

- Stronger XSS posture for scripts; interactive UI works under CSP.
- Higher TTFB / no edge HTML cache for marketing routes compared with pure SSG.
- Gate and e2e tests must assert live CSP headers and browser interactivity, not
  only a static hash in config.

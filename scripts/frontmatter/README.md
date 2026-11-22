# frontmatter/

<!-- brief -->

- **Purpose:** Schema-driven markdown frontmatter validation and two-way
  `related` checks.
- **Key files:** `applyJsonSchemaSubset.ts`, `loadKindSchema.ts`,
  `checkRelatedBacklinks.ts`, `exemptions.ts`; CLI is
  `scripts/validate-frontmatter.ts`.
- **Incident:** kind `runbook`/`decision` schemas reject placeholder ids and
  extra fields → use `standard` for plans with custom keys; template ADR id
  `ADR-0000` (kb:c890b338-c18b-4ba0-aa4d-8bd2641b9e32)
- **Incident:** `related:` → `docs/plan/archive/` looked green on fresh clone →
  prose backticks only; guard `tests/audit/frontmatterRelatedNoArchive.test.ts`
  (kb:88bb72f5-ed1c-4b54-9acd-7ed92991e895)
- **Incident:** Matt Pocock `docs/agents/*.md` failed frontmatter/MD013/MD025 →
  exempt `docs/agents/` in exemptions + `.markdownlintignore` + registry
  pathMatch (kb:a9cdac9e-f489-4b6f-968b-e35701db98ba)
- **Incident:** jscpd self-clone const/enum checks in `applyJsonSchemaSubset` →
  `pushConstEnumErrors` (kb:7be67bd6-1c2b-42d7-9a51-6d95e13b2067)
- **Tests:**
  `pnpm exec vitest run tests/gates/validateFrontmatter.test.ts tests/audit/frontmatterRelatedNoArchive.test.ts`,
  `pnpm run check:frontmatter`

<!-- /brief -->

## What lives here

| File                       | Role                                                                |
| -------------------------- | ------------------------------------------------------------------- |
| `exemptions.ts`            | Paths skipped by the gate (`README`, `AGENTS`, archive, …)          |
| `applyJsonSchemaSubset.ts` | Small JSON Schema subset (no ajv)                                   |
| `loadKindSchema.ts`        | Loads `docs/schemas/<kind>.schema.yaml` or `document.schema.yaml`   |
| `checkRelatedBacklinks.ts` | Reciprocal `related` for outgoing `.md` links (mirrors check-tsdoc) |

CLI entry remains `scripts/validate-frontmatter.ts`
(`pnpm run check:frontmatter`). Tier 0 file scope:
`scripts/gates/frontmatter-files.ts`.

## Commands

```bash
pnpm run check:frontmatter
pnpm exec tsx scripts/gates/frontmatter-files.ts docs/runbooks/setup.md
pnpm exec vitest run tests/gates/validateFrontmatter.test.ts
```

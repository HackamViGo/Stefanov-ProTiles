# logic/

- **Purpose:** loaders and parsers. Read `content/**` via
  `shared/readContentJson.ts`, validate, return ready view models. Plain
  TypeScript, no React.
- **Key files:** `<slug>/loadXPage.ts` + `parseX.ts`,
  `site/buildContentSecurityPolicy.ts` (sitewide), `contacts/processInquiry.ts`,
  `shared/` (infra).
- **Trap:** never import from `src/ui`. Return types live in `src/contracts`.
- **Trap:** no user-facing (Bulgarian) string literals here; copy belongs in
  `content/*.json`.
- **Trap:** parsers must throw on missing or empty required fields; match
  existing key shapes when adding fields.
- **Incident:** inquiry delivery failures invisible to visitor/owner →
  `mapInquiryFormErrorMessage` + `logInquiryServerEvent` (kb:15ccde98-232c-4df4-b85e-ec381f461d58)
- **Tests:** `pnpm exec vitest run tests/logic`, `pnpm run test:coverage`
  (pricing paths in `vitest.config.ts`), `pnpm dev` after JSON edits.

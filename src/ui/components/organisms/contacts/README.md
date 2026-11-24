# organisms/contacts/

<!-- brief -->

- **Purpose:** contacts inquiry form, layout, and calculator hand-off offer card.
- **Key files:** `InquiryForm.tsx`, `ContactsPageLayout.tsx`,
  `InquiryOfferSummary.tsx`.
- **Incident:** contacts Offer summary used `--final` 2-col grid → crushed lines
  in narrow sidebar; use `embedded` / `--embedded`
  (kb:db895864-99f1-433a-b1ac-6102b9a09455).
- **Tests:**
  `pnpm exec vitest run tests/ui/calculator/offerPanelAsideClassName.test.ts`.

<!-- /brief -->

---
kind: standard
id: plan-2026-12-11-site-header
title: "Plan: site header, mobile menu and footer theme menu"
status: done
created: 2026-12-11
updated: 2026-12-11
owner: human
---

# Site Header Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The header shows the masked phone and „Заявете оглед“, the mobile row
gets ☰ and fluid sizes, the theme menu moves to the footer, and the drawer
peeks once per visit after 5 s.

**Architecture:** Logic adds the phone and the call label to the site chrome
view model; the header reuses the call `ContactButton` of `K2-4` (pill on
desktop, round icon link on mobile, CSS picks one per breakpoint); the footer
gets the `ThemeMenu`; the drawer hook changes its timer, amount and memory.

**Tech Stack:** Next.js 16.4.6, React 19.3.1, plain CSS in `src/ui/CSS/`,
Vitest 4.1.12 (node, static markup), Playwright 1.65.1.

**Spec:** `docs/pages/header/design.md`; rules
`C13-1` to `C13-6` in `SPEC.md` section 13 (`ADR-0031`).

## Global Constraints

- Breakpoint: mobile header below 1024 px, desktop from 1024 px (as today).
- Desktop left of the actions, the nav links, the logo and every page body stay
  as they are.
- Masked phone text: `+359 89X XXX XXX`. Bubble text: `0894 235 435`. Link:
  `tel:+359894235435`. All built from env `NEXT_PUBLIC_CONTACT_PHONE`
  (`0894235435`); without it no call control is shown.
- Copy: Bulgarian only, in `content/`. The only new key is `callLabel`
  („Обадете се“) in `content/site/navigation.json`.
- Every test carries `// spec: C13-n` (or `K2-4`). Strict gates, no
  suppressions without an inline reason. No new packages.
- Layers (`ARCHITECTURE.md` C2-1, C2-2): Logic formats, UI imports contracts
  only, an organism imports no organism.
- E2E runs against a production build. Build and run with the phone set:
  `NEXT_PUBLIC_CONTACT_PHONE=0894235435 pnpm run build`, then
  `NEXT_PUBLIC_CONTACT_PHONE=0894235435 pnpm exec playwright test <file>`.
  Phone-dependent e2e tests skip without the env, like `contacts-smoke`
  (ADR-0019).

## Review Focus

- No phone in env: the header shows no call pill and no handset, the row still
  fits, „Заявете оглед“ stays. (Task 1 loader test, Task 2 static markup test.)
- Visitor opens the drawer before the 5 s peek: no peek later in the visit.
  (Task 5 e2e.)
- Touch screen at 1024 px or wider (coarse pointer): the pill is a `tel:`
  link, as `K2-4`. (Task 2 e2e.)
- Footer theme menu at the bottom of the page: the panel opens upward and stays
  on screen. (Task 3 e2e.)
- Tablet widths 401–1023 px: full sizes, one row, ☰ clickable and not covered
  by the edge strip. (Task 4 e2e at 768 px.)

---

### Task 1: Phone and theme copy in the site chrome view model

**Files:**

- Move: `src/logic/contacts/readPublicContact.ts` →
  `src/logic/shared/readPublicContact.ts` (and its test to
  `tests/logic/shared/readPublicContact.test.ts`; update the import in
  `src/logic/contacts/loadContactsPage.ts`)
- Modify: `src/contracts/contacts/contactChannels.ts`,
  `src/contracts/site/siteChrome.ts`, `src/logic/site/parseNavigation.ts`,
  `src/logic/site/loadSiteChrome.ts`, `content/site/navigation.json`
- Test: `tests/contracts/contacts/contactChannels.test.ts`,
  `tests/logic/site/loadSiteChrome.test.ts` (create if missing; check
  `rg -l parseNavigationData tests` for an existing navigation test and extend
  it)

**Interfaces:**

- Produces:
  - `formatMaskedPhone(phone: string): string` in `contactChannels.ts`.
  - `export type SiteThemeMenuCopy = { menuLabel: string; choiceLabel: string; options: { id: ThemeChoice; label: string }[] }` in `siteChrome.ts`.
  - `SiteChromeViewModel["header"]` gains
    `call: { phone: string; maskedLabel: string; label: string } | null`;
    `header.theme` becomes `SiteThemeMenuCopy`.
  - `SiteChromeViewModel["footer"]` gains `theme: SiteThemeMenuCopy` (the same
    object as the header's).
  - `parseNavigationData` returns `callLabel: string` too.

- [ ] **Step 1: Write the failing tests**

```ts
// spec: C13-2
it("masks all but the first two national digits", () => {
  expect(formatMaskedPhone("0894235435")).toBe("+359 89X XXX XXX");
  expect(formatMaskedPhone("+359 894 235 435")).toBe("+359 89X XXX XXX");
});
// spec: C13-2
it("throws on a phone that is not a Bulgarian mobile number", () => {
  expect(() => formatMaskedPhone("12")).toThrow(/12/);
});
// spec: C13-2 (loadSiteChrome, vi.stubEnv as in loadContactsPage.test.ts)
// env "0894235435" → header.call equals
//   { phone: "0894235435", maskedLabel: "+359 89X XXX XXX", label: "Обадете се" }
// env "  " → header.call is null
// spec: C13-4
// footer.theme deep-equals header.theme
```

- [ ] **Step 2: Run them, expect FAIL** —
      `pnpm exec vitest run tests/contracts/contacts/contactChannels.test.ts tests/logic/site/loadSiteChrome.test.ts`
      fails on the missing export and fields.

- [ ] **Step 3: Implement.** `formatMaskedPhone` uses `toE164Phone`; a null
      result or a national part (after `+359`) that is not 9 digits throws an
      `Error` naming the input. Output: `+359 ` + first two national digits +
      `X XXX XXX`. Add `"callLabel": "Обадете се"` to `navigation.json`;
      `parseNavigationData` checks it with `assertNonEmptyString`. The loader
      reads the phone with `readPublicContactInfo()` and sets `call` to `null`
      when it is null.

- [ ] **Step 4: Run the tests, expect PASS**, plus
      `pnpm exec vitest run tests/logic/contacts` (the moved reader still
      works for `<contacts>`) and `pnpm run lint:types`.

- [ ] **Step 5: Commit** —
      `feat(site): add the call phone and footer theme copy to the site chrome`

### Task 2: Call pill and handset in the header

**Files:**

- Modify: `src/ui/components/atoms/Button.tsx` (add `"aria-label"?: string`,
  passed to `Link`, `a` and `button`),
  `src/ui/components/molecules/ContactButton.tsx`,
  `src/ui/components/organisms/site/SiteHeader.tsx`,
  `src/ui/CSS/site/header.css`
- Test: `tests/ui/molecules/contactButton.test.ts`,
  `tests/e2e/site-header.spec.ts` (create)

**Interfaces:**

- Consumes: `header.call` from Task 1.
- Produces: `ContactButton` gains `className?: string` (added to the outer
  element of every call/mail form) and `iconOnly?: boolean` (call only: always
  a `tel:` `Button` link, icon only, `aria-label={label}`, classes
  `contact-button contact-button--icon`).

- [ ] **Step 1: Write the failing tests**

```ts
// spec: C13-3 (static markup)
// ContactButton { kind: "call", label: "Обадете се", phone: "0894235435", iconOnly: true }
//   → contains 'href="tel:+359894235435"' and 'aria-label="Обадете се"',
//     does not contain the text "Обадете се" outside the attribute.
// spec: C13-2
// ContactButton { kind: "call", label: "+359 89X XXX XXX", phone: "0894235435", className: "header-call" }
//   → contains "header-call" and "+359 89X XXX XXX", no 'href="tel:'.
```

E2E in `tests/e2e/site-header.spec.ts` (skip without the phone env):

```ts
// spec: C13-1 — at 1280×720 on "/": `.site-header .theme-menu` count 0;
//   in `.header-actions` the pill (button named "+359 89X XXX XXX") comes
//   before the link "Заявете оглед" whose href is "/contacts".
// spec: C13-2 — pill click → role "status" in `.site-header` has
//   "0894 235 435"; Esc hides it; click again, click body at (8, 400) hides it.
// spec: C13-2 — coarse pointer (matchMedia stub as in contacts-smoke) at
//   1280 px: the pill is a link with href "tel:+359894235435".
// spec: C13-3 — at 390 px: the link named "Обадете се" in `.site-header`
//   has href "tel:+359894235435"; the pill is not visible.
```

- [ ] **Step 2: Run the unit tests, expect FAIL.**
- [ ] **Step 3: Implement.** In `SiteHeader`, remove the header `ThemeMenu`
      (and the `.header-actions__theme` CSS). In `.header-actions`, when
      `props.call` is set: the pill
      `<ContactButton kind="call" phone label={maskedLabel} className="header-call header-call--pill" />`
      and the round link
      `<ContactButton kind="call" phone label={label} iconOnly className="header-call header-call--icon" />`,
      then the existing CTA. CSS: below 1024 px only `--icon` shows, from
      1024 px only `--pill` shows. Pill: outlined like `button--secondary`,
      48 px high, 0 20px 0 16px padding, 10 px gap, gold (`--color-accent`)
      handset; bubble right-aligned under it (10 px gap). Round link: circle,
      `--color-surface`-like background, 1 px border, gold icon (size comes in
      Task 4). Match `.scratch/mockups/header-theme.html` option A.
- [ ] **Step 4: Run unit tests (PASS), build with the phone, run
      `tests/e2e/site-header.spec.ts` and `tests/e2e/contacts-smoke.spec.ts`
      (PASS; the contacts `K2-4` tests must not pick the header pill).**
- [ ] **Step 5: Commit** —
      `feat(site): masked phone call pill and handset in the header`

### Task 3: Theme menu in the footer

**Files:**

- Modify: `src/ui/components/organisms/site/SiteFooter.tsx`,
  `src/ui/CSS/site/footer.css`, `tests/e2e/theme-and-mobile-hydration.spec.ts`
- Test: `tests/ui/organisms/siteFooter.test.ts` (create)

**Interfaces:**

- Consumes: `footer.theme: SiteThemeMenuCopy` from Task 1; `ThemeMenu`
  molecule as used in `SiteHeader` today.

- [ ] **Step 1: Write the failing test**

```ts
// spec: C13-4 — renderToStaticMarkup(SiteFooter with a theme copy fixture)
//   contains 'class="theme-menu footer__theme' (or the root class ThemeMenu
//   renders plus "footer__theme") and the trigger label "Тема".
```

- [ ] **Step 2: Run, expect FAIL.**
- [ ] **Step 3: Implement.** `SiteFooter` takes `theme: SiteThemeMenuCopy` and
      renders `<ThemeMenu className="footer__theme" … />` in the
      `.footer__copy` cell, after the year. CSS: the panel opens upward
      (`.footer__theme .theme-menu__panel { top: auto; bottom: calc(100% + 0.5rem); }`),
      trigger colours readable on `--color-footer-bg` in both themes.
- [ ] **Step 4: Update `theme-and-mobile-hydration.spec.ts`**: the theme test
      uses `.footer__theme` instead of `.header-actions__theme`, and adds
      `// spec: C13-4`: after the trigger click the open panel's bounding box
      lies inside the viewport (scroll the footer into view first). Run the
      unit test and this e2e file: PASS.
- [ ] **Step 5: Commit** — `feat(site): theme menu moves to the footer`

### Task 4: Mobile row with ☰ and fluid sizes

**Files:**

- Create: `src/ui/components/atoms/MenuIcon.tsx` (three-line svg,
  `aria-hidden`, like `ThemeMenuIcon`; path as `i-burger` in
  `.scratch/mockups/header-menu.html`)
- Modify: `src/ui/components/organisms/site/SiteHeader.tsx`,
  `src/ui/components/molecules/MobileNavDrawer.tsx`,
  `src/ui/CSS/site/header.css`, `src/ui/CSS/site/brand.css` (header-scoped
  rules only), `tests/e2e/theme-and-mobile-hydration.spec.ts`
- Test: `tests/e2e/site-header.spec.ts`

**Interfaces:**

- Consumes: Task 2 classes `header-call--icon`, `header-actions__cta`.
- Produces: `.header-menu-toggle` button (first child of `.header-content`).

- [ ] **Step 1: Write the failing e2e tests**

```ts
// spec: C13-3 — for width of [360, 375, 400, 768] (height 800), on "/":
//   ☰, `.site-header .brand__mark`, `.brand__name`, handset, CTA are visible,
//   their boxes share one row (|centerY − centerY(☰)| ≤ 2), none intersect,
//   CTA right edge ≤ width, and box(handset).left − box(.brand__name).right ≥ 8.
// spec: C13-3 — width 320: `.site-header .brand__name` not visible, the other
//   four as above, CTA right edge ≤ 320.
// spec: C13-3 — sizes: at 360, ☰ width 32 and handset 38; at 400 and 768,
//   ☰ 40 and handset 42 (±0.5).
// spec: C13-5 — at 390: click getByRole("button", { name: "Отвори меню" })
//   (the ☰; must be the only button with this name) → `.mobile-nav-drawer--open`
//   visible and ☰ has aria-expanded="true".
```

- [ ] **Step 2: Build, run, expect FAIL.**
- [ ] **Step 3: Implement.**
  - `SiteHeader`: before `BrandLockup`, a `<button type="button" className="header-menu-toggle" aria-label={brandOpenMenu} aria-expanded={mobileOpen} aria-controls={mobileMenuId} onClick={openMobile}><MenuIcon /></button>`; hidden from 1024 px.
  - `MobileNavDrawer`: the edge strip gets `aria-hidden="true"` and
    `tabIndex={-1}` (the ☰ is the accessible control now; drop the
    `edgeOpenLabel` prop if nothing else uses it). Its swipe and tap stay.
  - CSS, below 1024 px, as custom properties on `.site-header` (px shown;
    rem equivalents are fine if stylelint wants them):

    | Property                             | Value                            |
    | ------------------------------------ | -------------------------------- |
    | row side padding                     | `clamp(10px, 10vw - 26px, 14px)` |
    | row gap and actions gap              | `clamp(6px, 5vw - 12px, 8px)`    |
    | ☰ width (height 40 px, transparent) | `clamp(32px, 20vw - 40px, 40px)` |
    | handset size                         | `clamp(38px, 10vw + 2px, 42px)`  |
    | CTA height                           | `clamp(40px, 5vw + 22px, 42px)`  |
    | CTA side padding                     | `clamp(12px, 10vw - 24px, 16px)` |
    | logo mark                            | `clamp(34px, 10vw - 2px, 38px)`  |

  - Below 360 px: `.site-header .brand__name { display: none; }`.
  - The edge strip starts below the header (`top: var(--header-height)`), so
    it never covers the ☰.
  - Tagline stays hidden below 1024 px. Desktop (≥1024 px) is unchanged.
- [ ] **Step 4: Update the old mobile test** in
      `theme-and-mobile-hydration.spec.ts`: it opens the drawer with the ☰
      and checks `aria-expanded` on the ☰. Build, run both e2e files: PASS.
- [ ] **Step 5: Commit** — `feat(site): mobile header row with menu button and fluid sizes`

### Task 5: Drawer peek after 5 s, once per visit

**Files:**

- Modify: `src/ui/hooks/site/useMobileNavPeekHint.ts`,
  `src/ui/components/molecules/MobileNavDrawer.tsx`,
  `src/ui/CSS/site/header.css`
- Test: `tests/e2e/site-header.spec.ts`

**Interfaces:**

- Produces: `useMobileNavPeekHint(enabled: boolean, open: boolean): boolean`
  (`enabled` = mobile layout; the hook itself handles `open`).

- [ ] **Step 1: Write the failing e2e tests** (390×844, `page.clock.install()`
      before `goto`, `sessionStorage` empty):

```ts
// spec: C13-6 — at 4.5 s no `.mobile-nav-drawer--peek`; at 5.1 s it is present.
//   Then in the page: take the drawer's animation from
//   `drawer.getAnimations()`, `pause()`, set `currentTime = 800`, read
//   `new DOMMatrix(getComputedStyle(drawer).transform).m41` and the drawer
//   width w: visible part (w + m41) is between 0.06·390 and 0.07·390.
// spec: C13-6 — after the peek, navigate with a drawer link to "/services",
//   run the clock 10 s: no peek class.
// spec: C13-6 — page.emulateMedia({ reducedMotion: "reduce" }): 10 s, no peek.
// spec: C13-6 — open with ☰ at 2 s, close with the backdrop at 3 s, run to
//   15 s: no peek class.
```

- [ ] **Step 2: Build, run, expect FAIL.**
- [ ] **Step 3: Implement.** `HINT_DELAY_MS = 5000`, `HINT_DURATION_MS = 1600`
      (equal to the CSS animation). When `open` becomes true, write the
      existing `sessionStorage` key `site-mobile-nav-edge-hint` = `"1"` and
      cancel a pending timer. The CSS keyframes: 0% and 100% at
      `translateX(-100%)`, 35%–65% at `translateX(calc(-100% + 6.5vw))`,
      `1.6s ease-in-out`. Reduced motion stays `animation: none` (the hook also
      skips).
- [ ] **Step 4: Build, run `tests/e2e/site-header.spec.ts` and
      `theme-and-mobile-hydration.spec.ts` (its peek test may need the clock
      too): PASS.**
- [ ] **Step 5: Commit** — `feat(site): drawer peeks once per visit after 5 s`

### Task 6 (lead): Docs, screenshots, owner check

- [ ] `DESIGN-SYSTEM.md` breakpoint row and "Global shell": theme menu in
      footer and drawer, ☰ in the mobile row, call pill and handset.
- [ ] `docs/pages/contacts/rules.md` `K2-4`: one line that the header
      reuses this call button (`C13-2`). No new glossary term: the header uses
      the call `ContactButton`.
- [ ] `PLAN.md`: tick the header item.
- [ ] Headless screenshots at 320, 360, 375, 400 and 1280 px, plus the open
      bubble, the footer theme menu and a calculator subpage at 390 px (its
      header behaves as before), sent to the owner.

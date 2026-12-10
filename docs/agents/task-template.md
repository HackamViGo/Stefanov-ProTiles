# Issue template

One issue is one task an agent can finish without asking anyone. Sonnet
(`/sonnet`) writes it with the owner while grilling. Opus (`/opus`) checks it
against the Definition of Ready, resolves the exact files into
`.agent/<n>/task.md`, and dispatches it. When a Matt Pocock skill (`to-spec`,
`to-tickets`, `triage`) brings its own template, use this one instead.

An issue may wait for weeks, so it describes behaviour and names areas. Exact
file paths and line numbers go stale; Opus finds them at dispatch time.

## Title

`<area>: <result>`, for example `calculator: a selected QuantityCard keeps its
grid cell`. Terms from `GLOSSARY.md`, routes as `<slug>`.

## Body

### Type

`bug`, `enhancement` or `chore`. Then three flags:

- **Visual:** yes or no. Yes means the verifier takes screenshots.
- **Gate change:** yes or no. Yes means `ready-for-human` and an ADR.
- **Owner input:** none, or what is still needed from the owner.

### Current and desired behaviour

What happens now, and what happens when the task is done, from the visitor's
or the owner's side. Edge cases and error states included.

### Rules

The rule IDs this task must satisfy, from `SPEC.md` or
`docs/reference/<page>-spec.md`. A behaviour without an ID gets a new rule:
Sonnet writes its text into the spec in the same session, before the label.

### Must stay unchanged

Behaviour next to the change that keeps working as it does now. This is where
an agent's tests go wrong most often, so name it.

### Area

The pages (`<slug>`), the `GLOSSARY.md` terms, the layer or folder
(`src/ui/CSS/calculator/`, `src/contracts/handoff/`) and the content files the
task touches.

### Copy

The exact Bulgarian text the owner approved, or `none`. Agents never write
site copy.

### Design

Visual tasks only: the ASCII layout the owner approved.

### Proof

For each rule ID: `unit`, `e2e`, or `owner on preview`.

### Docs to update

`GLOSSARY.md` (a new name), an ADR (a decision that is hard to reverse),
`PLAN.md`, a page spec, or `none`.

### Out of scope

The neighbouring work this task leaves alone.

### Blocked by

`#<n>` for each issue that must close first, also set as a GitHub dependency.

## Definition of Ready

`ready-for-agent` goes on only when all of these hold. Opus checks the same
list before dispatch; a miss turns the issue into `needs-info` with a comment
that names the gap, and it goes back to Sonnet.

1. Every section above is filled, or says `none`.
2. Every rule ID exists in a spec.
3. Nothing in the issue waits for the owner. An owner part is its own
   `ready-for-human` issue.
4. No gate change, secret, account, payment or deploy. Those make it
   `ready-for-human`.

## Checklist before writing

The owner is not a programmer and will not think of these. Sonnet runs the
list for every issue, with `repo-scout` for the facts:

1. **Current use.** Where the thing is used today and what depends on it. A
   change to a shared helper, contract or component touches every caller.
2. **Rules.** An existing ID, or a new rule text.
3. **Docs.** Which of `GLOSSARY.md`, an ADR, `PLAN.md`, a page spec changes.
4. **Copy and design.** Approved text and approved layout, word for word.
5. **Unchanged.** What must keep working.
6. **Gate, secret, account.** Any of them makes an owner issue.
7. **Mobile and search.** Mobile first; any effect on SEO or GEO.
8. **Numbers.** A change to a golden scenario's lines or total needs the owner.
9. **Order.** Which issues block this one, and which it blocks.

## Definition of done (every task)

Opus copies this into `task.md`; the issue does not repeat it.

- `pnpm run check:commit` and `pnpm run lint:tsdoc` pass.
- Each rule ID has a test with `// spec: <ID>` that asserts the rule.
- No change outside the area, no protected file, no dependency or version.
- `task-verifier` passes; the summary of `status.md` is on the issue.

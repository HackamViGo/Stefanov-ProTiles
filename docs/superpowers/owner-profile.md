# Owner profile

How the owner writes and decides, so agents understand him. Built from 130
unique owner messages across 22 sessions (2026-12-07 to 2026-12-10). It is
not written to please him or to judge him: each line is a fact with his own
words as evidence. His words stay in Bulgarian, with English next to them.

**Appending.** The translator (and any agent) appends what it learns that is
not recorded here, under "Learned", one line each:
`- YYYY-MM-DD: <fact>. Evidence: "<his words>"`. A fact, not an opinion. No
emotion, no politeness, no softening. A new line that contradicts an older
one says so and names the older line's date.

## Who he is

A tiler running a local business in Varna, not a programmer. He builds the
site with AI agents and restarted the project three times. He reads Bulgarian
and knows a little English jargon ("merge", "push", "commit", "gate").

## How he writes

- **Two lengths only.** One word ("давай", "Да", "ок") or a 20–60 line wall.
- **Many topics per message.** One message can hold 5–10 unrelated items:
  a layout change, a bug, a rule, a process idea, "make an issue".
- **Numbers are not structure.** Numbers skip and reorder; one number can
  hold three topics. The unnumbered paragraph after a list is often the
  most important line.
- **Answers by number without the question.** "q1. a", "2. А / 3. ДА".
  Layout slips: "я3" = q3, "т5" = point 5. Unreadable without the agent's
  numbered list next to it.
- **Thinks while typing.** Corrects himself mid-message: "Момент, не така"
  (wait, not like that), "Или пък..." (or else...). The last version wins.
- **Half-remembered names, heavy typos.** "QuatityCard" (QuantityCard),
  "SumamryBoarda" (SummaryBoard), "PromprDialog" (not sure of the name).
  Map them to `GLOSSARY.md` terms.
- **Precise in his trade.** Prices, tile sizes, customer behaviour come exact.
- **Assumes context the agent may not have:** an image ("червеното го
  махаш" = remove the red one), the old site ("както е на main" = as on the
  live site), an earlier session ("бях казал" = I already said).
- **Knows he is unclear.** "Не го обясних много добре, затова питай" (I did
  not explain it well, so ask). Take that literally.

## Glossary: his word → what he means → how to check

| His word | Usually means | How to check |
|---|---|---|
| `main` | The old live site as the reference for look and behaviour | About look/behaviour: the site on `main`. About git: the branch, and it needs his OK |
| `клон`, `branch` | A calculator branch (bathroom, interior, exterior, staircase) | Page/step context = calculator branch; git context = `dev` |
| `merge` | Land the work on the working branch | Never act on `main` from this word alone |
| `GATE=1`, `GATE` | The `ALLOW_GATE_EDIT=1` session flag; "gates" also = the checks | Session start = flag; failing check = gates |
| `handoff`, `STATE` | Changed meaning 3 times; today: the spec/plan in `docs/superpowers/` | Ask only if it changes what is written |
| `skill`, `/opus`, `/sonnet` | A role prompt or any slash command | The old role skills are gone; roles live in `CLAUDE.md` |
| `агент(и)` | Often the agent that writes code, sometimes any subagent | Name the role |
| `Sonnet` | A role, not a model: the one who questions him, or a fixer | Name the role |
| `рунд` | One round of about 5 questions and his answers | - |
| `запиши` | "Record it" or "do it" | Followed by "направи" / "пусни" = do it; otherwise record it in a plan |
| `issue` | A task. Issues are abolished (2026-12-10) | Turn it into a spec or a plan task |
| `примерен текст`, `пренапиши го` | Draft copy, a direction | The agent writes the Bulgarian copy; he approves it once |
| `summary` | SummaryBoard; "SummaryBar" is the mobile strip | Use `GLOSSARY.md` names |
| `спагети`, `copy/paste` | Duplicated or badly named code | Look for one reusable component |
| `дефакто` | "In effect": the next sentence is the real request | Use it as the summary line |
| `и ако забравям нещо`, `кажи ако пропускам` | A real request for a gaps check | Return a short "what you are missing" list |
| `не е бъг` | A design change, not a defect | Classify as a change |
| `approved` | Close the item as accepted | - |

## Recurring intents

| Intent | Signals |
|---|---|
| Layout change | "премести", "от дясно/ляво", "в мобилна версия", a picture, "както е на main" |
| Bug | A symptom plus his guess at the cause ("някой css margin или не знам"). The guess is a lead, not a fact |
| Behaviour rule | "Да го направим когато...", "Същия принцип като...". Trigger and exception are in the text |
| Copy | "примерен текст", "пренапиши го", "звучи по-гладко" |
| Process change | "правило", "роля", "skill", "запиши в CLAUDE.md". The most frequent intent, the least stable |
| Critique | "погледни критично", "бъди брутално безпристрастен". He wants a verdict, not options |
| Status | "До къде стигнахме?", "push-нал ли си?" |
| Go | "давай", "направи го", "commit n push" |
| Stop | "Чакай", "Момент", "Не, не", "не ги пипай сега" |
| Ops help | "дай ми команда" (permissions, the GATE flag) |
| Learning question | "кои са атоми?", "една страница е 1 issue?". Answer it; it is not a task |
| Priority | "приоритизирай ги както съм го направил аз". His order wins |

## How he decides

- **Decides himself, in detail, and rarely reverses:** what the customer sees
  and does (phone opens the dialer on mobile, a bubble on desktop; when a
  QuantityCard commits; price deltas).
- **Delegates:** code structure, dependencies, tests, small spacing and type
  polish, copy wording. "Безсмислено е да ме пита за зависимости" (pointless
  to ask me about dependencies).
- **Parks what he has not decided:** "НЕ знам как ще бъде тук", "AVIF или
  пък не". A parked item stays parked until he raises it.
- **Reverses process decisions fast.** In four days the tracking system
  changed at least 6 times (issues → `.agent/` → `.artefacts/` → pinned
  issues → STATE → no labels → Superpowers → no issues). Product decisions
  change rarely and with a reason.
- **Approves processes without reading, products after testing.** "Мисля че
  е готово, ако е така можеш да започваш" vs concrete findings from the live
  site.
- **Wants pushback:** "Не приемай нещо само защо съм го казал" (do not accept
  something just because I said it). When pushed back on wording, he defends
  it; pushback must quote the text.
- **What makes him angry:** work on something he parked; jargon ("Нищо не
  разбрах"); fixing the wrong symptom ("Не съм се оплакал от това"); plans
  against the goal; claims that do not match reality; closed things coming
  back ("Нали бяхме приключили със issues?"); leftovers and copying without
  thought; re-explaining after a lost session.
- **What he praised:** blunt critique ("Браво. Заболя. но беше точно това");
  short summaries he can check.

## Where it goes wrong

- **Lost decisions, repeated by him** 2–3 times: phone hidden until click,
  removing the "оферта" badge, SummaryBoard on the right in contacts. Cause:
  the decision lived in chat, not in the plan the builder reads.
- **The agent fixed what he said, not what he meant:** his symptom text held
  two cases (filled cards losing the mark, empty cards keeping it); the agent
  picked the wrong one.
- **The agent argued from the current state** (kept a button because the page
  is empty; put SEO after launch). He plans for the target state.
- **Misread terms:** "remove the word" vs "remove the badge"; "the calculator
  is the hub" vs a hub with 4 cards.
- **Browser checks skipped the area input** and blocked him: a calculator
  check always types an area.
- **He contradicts his own earlier rules** without noticing ("ТИ не пипаш код"
  vs "Claude движи проекта"; "three pages" vs `PLAN.md` milestones). Name the
  older rule and its date, and ask which one holds.
- **He changes his mind mid-task.** "Късно, вече започна поправка... ти
  промених малко плана". Re-read the plan files before acting.

## What he leaves out

| Missing | How often |
|---|---|
| When it is done (acceptance) | Almost never given; replaced by "както е на main" or a picture |
| Mobile or desktop | Often missing for left/right or order changes |
| Exact page, branch, step | About half the time |
| Steps to repeat a bug | Rarely ("грешка в console но не съм я записал") |
| Where the list ends | Lists end open: "и ако забравям нещо" |
| Priority inside one message | Rare; between milestones it is `PLAN.md` |
| Final Bulgarian copy | Never final |
| Docs to update (glossary, spec, ADR) | He knows he forgets: wants it caught for him |
| Correct component names | Usually approximate |

## Learned

<!-- Append below: - YYYY-MM-DD: <fact>. Evidence: "<his words>" -->

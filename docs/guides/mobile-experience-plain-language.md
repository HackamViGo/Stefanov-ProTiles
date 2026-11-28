---
kind: standard
id: mobile-experience-plain-language
title: "Mobile experience — plain-language rules"
status: active
created: 2026-11-27
updated: 2026-11-27
owner: human
related:
  - ../reference/mobile-experience-technical.md
---

## Mobile experience — plain-language rules

This guide is for a non-technical reader. It explains what a good phone
version of the site must feel like, what is mandatory, and what is strongly
recommended. The matching technical document is
[mobile-experience-technical.md](../reference/mobile-experience-technical.md).
Each section there maps back to the same numbered rules below.

**Calculator note:** for the calculator, treat only the **Summary** area as a
stable design reference. Other calculator controls and layout will change; do
not treat them as fixed mobile rules.

**Current site (short):** the desktop site already exists as one shared shell
(header, content, footer) for all public pages. On phones the same pages
narrow and stack. A slide-in navigation panel exists, but several mobile
details are still incomplete or hard to discover. Use the rules below as the
bar for “done,” not as a claim that everything is already finished.

---

## What “good on mobile” means

On a phone, people hold the device with one or two hands, tap with a finger
(not a precise mouse), often walk or stand, and share attention with the real
world. A good mobile site:

1. Lets them reach the main actions without hunting.
2. Never forces sideways scrolling just to read normal text.
3. Does not hide important buttons under the home indicator, notch, or keyboard.
4. Feels familiar (like other sites they already use).
5. Stays calm: no dizzy motion, no traps, no dead ends.

If the first screen could belong to another brand after removing the logo, the
branding is too weak — but that is a design judgment. Usability still comes
first: if they cannot open the menu or hit a button, brand beauty does not
help.

---

## Always (mandatory rules)

These are the rules that should never be optional for a public marketing site
that aims for accessibility and basic professionalism.

### A1. Everything important must be reachable with a finger

Buttons, links in the header, menu items, and form actions must be large enough
and spaced enough that a normal finger can hit them without often hitting the
neighbor by mistake.

- Think “postage stamp,” not “grain of rice.”
- Tiny edge strips or icon-only controls with no clear hit area fail this rule.
- Text links inside a paragraph are a special case; they can stay inline.

### A2. The page must not require sideways scrolling to read

At a narrow phone width, text and normal sections should stack so you only
scroll up and down. Sideways scrolling for ordinary copy feels broken and
excludes people who enlarge text.

Exceptions exist for true two-dimensional things (maps, some tables, galleries
that intentionally scroll sideways _inside_ their own box). The _page itself_
should still not slide left–right.

### A3. Fixed bars must not eat the content or the system UI

If there is a sticky header, sticky offer bar, or bottom bar:

- Content must still be readable underneath (padding / scroll space).
- Controls must not sit under the phone’s home bar or notch.
- When someone focuses a form field, the field must not hide forever behind a
  sticky bar.

### A4. Navigation must be obvious, closable, and not a trap

On a phone, the full menu is usually behind a control (commonly a “hamburger”
or another clear open control).

Mandatory behavior:

- It is clear how to **open** the menu.
- It is clear how to **close** it (visible close, tap outside, or system Back /
  Escape where that makes sense).
- Opening the menu does not lock the person forever with no exit.
- After closing, attention returns sensibly (they are not stranded).
- The menu shows which page they are on.

A thin mystery strip at the edge of the screen with no familiar icon is a
discoverability problem even if a power user can swipe it.

### A5. People must know where they are and what just happened

- Current page is marked in navigation.
- Forms say when something is sending, succeeded, or failed — in plain words.
- Errors say what went wrong and what to do next (not cryptic codes).

### A6. Keyboard and assistive tech must work

Even on phones, some people use external keyboards, switch devices, or screen
readers.

- There is a way to skip repeated chrome and jump to the main content.
- Focus (the “you are here” outline for keyboard users) is always visible when
  moving with keys.
- Contrast of text and important UI against the background is strong enough to
  read outdoors.

### A7. Motion must respect “reduce motion”

Some people get sick from sliding, parallax, or large moving panels. If the
phone’s accessibility setting asks for reduced motion, the site must calm down:
keep gentle fades if needed, drop big slides and scroll-linked drama, and never
leave content invisible because an animation never finished.

### A8. The first important image must load as if it matters

The big hero or first meaningful picture is often what people wait for. It
should appear quickly and not jump the layout when it arrives. Extra gallery
images can wait until the person scrolls near them.

### A9. One job per section; few top choices

Do not dump every offer, address, schedule, and promo into the first screen.
On a phone, clutter costs more than on a wide monitor. A short set of main
destinations beats a long puzzle of equal-looking links.

---

## Strong recommendations (should)

Not always a hard legal/accessibility floor, but they strongly improve real use.

### R1. Prefer familiar patterns (Jakob’s Law)

People spend most of their time on _other_ sites. A recognizable menu button,
logo on the left, contact action in a predictable place, and a normal footer
reduce learning cost. Unusual gestures are fine as _extras_, not as the only
way in.

### R2. Aim larger than the absolute minimum for primary actions

Accessibility minimums exist so small targets are not _illegal_ in the
standard. For primary CTAs and menu items on touch, larger still feels better
and reduces mistakes. Put frequent actions where the thumb naturally rests when
that does not fight the brand layout.

### R3. Keep the header compact on small screens

A tall fixed header steals vertical space. On a phone, every row of chrome is
content the person cannot see. Prefer a compact bar + drawer over a tall block
that stays forever.

### R4. Forms must feel phone-native

- Correct keyboard type where it helps (phone, email).
- Labels stay visible; placeholders alone are weak.
- Validate after the person has tried, not by shouting on first paint.
- Sticky submit / summary bars must clear the home indicator.

### R5. Motion should help orientation, not decorate endlessly

A short open/close of the menu is useful. Endless scroll theater that fights
finger scrolling is not. Prefer opacity and small moves over large page-wide
transforms on mobile.

### R6. Test with a handful of real people on real phones

About five people per round, with concrete tasks (“find services,” “open
price list,” “send a message”), finds most problems. Fix, then test again. A
large one-shot test is weaker than several small rounds.

### R7. Check outdoors and one-handed

Bright sun kills weak contrast. One-handed use kills tiny corner targets. If it
only works at a desk with a mouse, it is not a mobile design.

---

## How the “always” rules feel in everyday language

| Always rule                | Everyday test                                                        |
| -------------------------- | -------------------------------------------------------------------- |
| A1 Targets                 | Can I hit every control with my thumb without zooming?               |
| A2 No sideways page scroll | At phone width, do I only scroll up/down to read?                    |
| A3 Safe sticky UI          | Is anything trapped under the notch or home bar?                     |
| A4 Nav open/close          | Can a first-time visitor open and leave the menu in under 5 seconds? |
| A5 Status                  | Do I always know the current page and form outcome?                  |
| A6 Access                  | Can I Tab through and still see where I am?                          |
| A7 Motion                  | With “Reduce Motion” on, is the site still usable and calm?          |
| A8 First image             | Does the hero show up quickly without jumping?                       |
| A9 Focus                   | Is the first screen doing one clear job?                             |

---

## Heuristics and “laws” in plain words

These are expert rules of thumb used when reviewing interfaces. They do not
replace watching real users.

**Nielsen’s heuristics (selected for mobile):**

1. **Status** — always know what is going on.
2. **Real-world language** — Bulgarian site copy people already understand.
3. **Control** — easy undo / close / back out of a menu or flow.
4. **Consistency** — same words and patterns across pages.
5. **Prevent errors** — stop bad input before it happens.
6. **Recognition** — show options; do not force memory.
7. **Shortcuts for experts** — gestures OK if the simple path remains.
8. **Minimalism** — remove noise that competes with the goal.
9. **Recover from errors** — plain fix steps.
10. **Help** — short, in context, when needed.

**Laws of UX most relevant on phones:**

- **Fitts** — bigger and nearer targets are faster and safer to hit.
- **Hick** — too many equal choices slow people down.
- **Miller / chunking** — keep primary nav to a short memorable set.
- **Jakob** — match common site conventions.
- **Doherty** — keep interactions feeling snappy (menu open, route change).

---

## Suggested human check list (no code)

1. Open the site on a real phone (not only a resized desktop window).
2. Try every public page: home, services, projects, price list, calculator,
   about, contacts, privacy.
3. Open and close the menu several ways.
4. Rotate to landscape once; confirm nothing critical breaks.
5. Turn on the system “Reduce Motion” setting and reload.
6. Enlarge text in the browser/OS and confirm you can still read and tap.
7. Ask five outsiders to complete: find a service, find prices, start contact.

---

## Sources (readable)

- [Nielsen — 10 usability heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
- [Nielsen — testing with 5 users](https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/)
- [Laws of UX](https://lawsofux.com)
- [WCAG 2.2 overview](https://www.w3.org/WAI/standards-guidelines/wcag/)
- Technical twin:
  [mobile-experience-technical.md](../reference/mobile-experience-technical.md)

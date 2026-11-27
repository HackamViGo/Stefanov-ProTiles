---
kind: standard
id: calculator-conformance
title: "Calculator branch conformance"
status: active
created: 2026-11-23
updated: 2026-11-27
owner: human
applies_to: ["content/calculator/**", "src/**", "tests/**"]
related:
  - ../reference/calculator-ui-inventory.md
---

## Calculator branch conformance

This checklist defines the observable acceptance bar for a calculator branch. It
was derived from the Bathroom and Interior branches. Exterior and Staircase use
this checklist as their acceptance bar; their branch-specific work is tracked
separately.

A branch passes only when every applicable item passes. Architecture checks are
separate from this user-facing checklist.

## Step chrome

- [ ] Exactly one question Step is visible after the branch is selected.
- [ ] The Step shows the branch name, current progress as `n/N`, the question,
      and supporting hint when one exists.
- [ ] A manual Step provides Back and Continue controls.
- [ ] An automatic Step advances only after a valid selection.
- [ ] Back returns to the previous Step without losing valid answers; Back from
      the first Step returns to the category picker.
- [ ] On every Step change, progress updates, focus moves to the new question,
      and the new position is announced to assistive technology.
- [ ] A live Summary is available from the first Step and shows an empty state
      before any priced answer exists.
- [ ] On a question Step Card, the Step Card is the input area and Summary is
      the output area. They are side-by-side on desktop, stacked on mobile, and
      never overlap.

## Option controls

- [ ] The whole option card is activatable and presents its title, optional
      description, and optional price or status.
- [ ] Selecting an option in an exclusive group replaces the previous
      selection; exactly one option remains active.
- [ ] Multiple options may remain active in a multiple-selection group, and an
      active option can be switched off.
- [ ] A quantity card reveals a numeric field with its unit and configured
      increment. Blank, zero, negative, and non-numeric values are not accepted
      as a quantity.
- [ ] Every selected-state indicator uses the same square check, including
      choice, toggle, quantity, and escape controls.
- [ ] An exclusive option exposes one selected radio state to assistive
      technology. A multiple-selection option exposes its pressed state, and a
      quantity option also exposes whether its field is expanded.
- [ ] Every option can be reached and activated by keyboard. Exclusive choices
      support the expected radio-group keyboard behavior.

## Nudge and validation

- [ ] If a required group is unanswered, Continue does not advance and the user
      is told what must be selected.
- [ ] A soft-required group is identified with its nudge prompt next to the
      relevant controls. Selecting a valid value clears that feedback.
- [ ] An invalid quantity is marked invalid in the accessibility tree and shows
      a positive-number message.
- [ ] A quantity left blank or at zero collapses on blur and does not continue
      to contribute to the Summary.
- [ ] Choosing an explicit Other or I-do-not-know escape bypasses unrelated
      required answers and reaches the intended final state.
- [ ] Bathroom unknown-size and unknown-demolition choices continue the flow
      and add an inspection or after-visit Summary line.
- [ ] Interior unknown area skips the remaining questions and reaches the final
      Summary without requiring unrelated format or laying-pattern answers.
- [ ] After a positive demolition quantity, the debris question appears. Yes
      and No produce the corresponding Summary result before advancing.

## Final Summary

- [ ] The final view has a clear ready state, final Summary title, and branch
      identity.
- [ ] Each selected priced item appears once with its label, quantity note when
      relevant, and line price. Inspection and quotation items appear in the
      after-visit group with their status.
- [ ] On mobile, final groups are count-labelled accordions initially closed.
      On desktop, groups are shown directly. Expanding a group reveals all its
      lines.
- [ ] A group with no lines is omitted instead of showing an empty heading.
- [ ] New calculation clears the branch answers and returns the user to a
      clean starting state.
- [ ] The Summary, total, actions, and line content do not overlap, clip, or
      become unreadable at either required viewport.

## Totals

- [ ] The total updates immediately after every valid selection and quantity
      change. The desktop Summary and mobile Summary bar show the same amount.
- [ ] The total has a clear label, a localized EUR value, and the expected
      approximate-labor qualifier.
- [ ] Only positive priced work contributes to the total. Inspection,
      quotation, and other after-visit items remain visible but are not counted
      as a known price.
- [ ] Every displayed counting line price reconciles with that line's amount,
      and the final total equals the sum of those lines.
- [ ] A quantity note shows the effective unit price used by its line total.
- [ ] The final total equals the last live total. Changing, removing, or
      revisiting an answer updates both lines and total consistently.
- [ ] The contacts page recomputes and presents the trusted total rather than
      trusting a client-supplied value.

## Contact actions

- [ ] The final Summary has one visually primary action that starts **The Hook**.
      It remains available regardless of whether a phone number is configured.
- [ ] The Hook navigates to `<contacts>` with the branch, answers, and provisional
      total. The contacts page receives those values for server recomputation.
- [ ] The final action area contains one secondary gray Call control directly
      below The Hook.
- [ ] WhatsApp, Viber, and other direct-chat or photo hand-offs are absent from
      the final action area. Restart is visually separate from The Hook and
      Call actions.
- [ ] Missing phone configuration does not disable The Hook or create a broken
      secondary action.

## Empty states

- [ ] Before a priced answer, the live Summary shows meaningful empty copy and no
      fake zero total.
- [ ] The mobile Summary bar shows its no-selection state and still offers a
      usable jump-to-Summary action.
- [ ] An early final caused by Other or unknown information shows priority or
      inspection-request copy and no misleading known total.
- [ ] A final Summary with no counting lines does not present a zero as a known
      price.

## Required viewport checks

- [ ] At 390×844 there is no horizontal overflow. Option layout is one column,
      labels and prices remain readable, controls are comfortably tappable, and
      content does not overlap.
- [ ] At 390×844 in the final state, the total, disclaimer, and primary The Hook
      action are visible in the first viewport. Final groups start closed, and
      the document may scroll vertically without clipping content.
- [ ] At 1440×900 there is no horizontal overflow. Question Step and live Summary
      are side-by-side, while the final summary, total, and actions are distinct
      and readable without overlap.
- [ ] At 1440×900 in the final state, the Summary card and its actions are visible
      and usable. The whole document is not required to fit within 900 pixels.

## Branch spot-checks

### Bathroom

- [ ] Area band, demolition, debris prompt, tile format, grout validation,
      details, and a priced final are reachable.
- [ ] Other reaches an early final with the correct empty-state copy.
- [ ] Unknown size and unknown demolition reach their inspection paths.

### Interior

- [ ] Room, quantity format and area, laying pattern, preparation, extras, and
      a priced final are reachable.
- [ ] Unknown area reaches an early final without requiring format or laying
      pattern answers.

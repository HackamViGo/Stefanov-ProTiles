---
kind: decision
id: ADR-0017
title: "One option card: QuantityCard replaces ChoiceCard"
status: active
created: 2026-12-08
updated: 2026-12-08
owner: human
---

## One option card: QuantityCard replaces ChoiceCard

`ChoiceCard` and `QuantityCard` rendered the same block: selection box, title,
description, badge and price hint. jscpd (threshold 0) rejects the copy, and a
molecule may not import another molecule (`C2-1`). The owner chose one card:
every option is a `QuantityCard`, and its `QuantityInput` shows only when the
option has a quantity. `ChoiceCard` is removed from the vocabulary
(`SPEC.md` section 6, `C2-7`).

## Consequences

No new component name and no duplicated markup. The name `QuantityCard` also
covers options without a quantity. A new atom for the shared block was the
rejected alternative.

---
kind: decision
id: ADR-0010
title: "One price rule: catalog price times multiplier"
status: active
created: 2026-12-07
updated: 2026-12-07
owner: human
---

## One price rule: catalog price times multiplier

The price list and the calculator must never disagree. Every price is the
catalog price times one multiplier (1, the entered quantity, or a measured
value), and names come from the catalog too. The old premium-format mechanism
and hidden rate factors are removed. Surcharges are separate visible lines.

## Consequences

Card titles can be long or differ from the old text. The owner accepts this and
fixes names in the catalog after testing. The calculator may only check
option → catalog, because the catalog has rows the calculator never uses.

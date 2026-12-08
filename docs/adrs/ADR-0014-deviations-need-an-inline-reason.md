---
kind: decision
id: ADR-0014
title: "Deviations need an inline reason and gate files are protected"
status: active
created: 2026-12-07
updated: 2026-12-07
owner: human
---

## Deviations need an inline reason and gate files are protected

A flat ban on suppression comments pushed agents to change the linter instead.
A deviation from a test, linter or script is now allowed only with an inline
comment that says WHY, and ESLint checks that the reason exists. Agents cannot
edit the gate files. A change to a gate file needs an ADR in the same pull
request, and CI checks that.

## Consequences

An exception is visible and explained instead of hidden. A test is skipped only
with an `eslint-disable` that carries a reason.

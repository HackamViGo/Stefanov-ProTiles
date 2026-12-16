/**
 * @file remembered name and phone: parse, freshness, serialize (K6-3).
 */

import { describe, expect, it } from "vitest";

import {
  parseContactProfile,
  serializeContactProfile,
} from "@/contracts/contacts/contactProfile";

const DAY_MS = 24 * 60 * 60 * 1000;
const NOW = 1_800_000_000_000;

function stored(savedAt: number): string {
  return JSON.stringify({ name: "Иван", phone: "0888123456", savedAt });
}

describe("contactProfile", () => {
  // spec: K6-3
  it("returns name and phone when the entry is fresh", () => {
    expect(parseContactProfile(stored(NOW - DAY_MS), NOW)).toEqual({
      kind: "fresh",
      name: "Иван",
      phone: "0888123456",
    });
  });

  // spec: K6-3
  it("treats an entry 31 days old as expired", () => {
    expect(parseContactProfile(stored(NOW - 31 * DAY_MS), NOW)).toEqual({
      kind: "invalid",
    });
  });

  // spec: K6-3
  it("treats malformed text and a wrong shape as invalid", () => {
    expect(parseContactProfile("{not json", NOW)).toEqual({ kind: "invalid" });
    expect(parseContactProfile('{"name":1,"savedAt":"x"}', NOW)).toEqual({
      kind: "invalid",
    });
  });

  // spec: K6-3
  it("treats a missing entry as absent", () => {
    expect(parseContactProfile(null, NOW)).toEqual({ kind: "absent" });
  });

  // spec: K6-3
  it("serializes name, phone and the time; nothing when both are empty", () => {
    expect(
      JSON.parse(serializeContactProfile(" Иван ", "", NOW) ?? ""),
    ).toEqual({ name: "Иван", phone: "", savedAt: NOW });
    expect(serializeContactProfile("  ", "", NOW)).toBeNull();
  });
});

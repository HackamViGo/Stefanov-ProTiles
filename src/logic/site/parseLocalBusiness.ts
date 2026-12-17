/**
 * @file validates content/site/local-business.json (C15-7).
 */

import type {
  LocalBusinessContent,
  LocalBusinessDay,
  LocalBusinessHours,
} from "../../contracts/site/localBusiness";

const DAYS: readonly string[] = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

function requireTime(value: unknown, field: string): string {
  if (typeof value !== "string" || !TIME.test(value)) {
    throw new Error(`local-business.json ${field} must be HH:MM`);
  }
  return value;
}

function parseHours(raw: unknown, index: number): LocalBusinessHours {
  const field = `openingHours[${String(index)}]`;
  if (typeof raw !== "object" || raw === null) {
    throw new Error(`local-business.json ${field} must be a JSON object`);
  }
  const entry = raw as Record<string, unknown>;
  const days = entry["days"];
  if (!Array.isArray(days) || days.length === 0) {
    throw new Error(
      `local-business.json ${field}.days must be a non-empty array`,
    );
  }
  for (const day of days) {
    if (typeof day !== "string" || !DAYS.includes(day)) {
      throw new Error(
        `local-business.json ${field}.days has an unknown day: ${String(day)}`,
      );
    }
  }
  return {
    days: days as LocalBusinessDay[],
    opens: requireTime(entry["opens"], `${field}.opens`),
    closes: requireTime(entry["closes"], `${field}.closes`),
  };
}

/**
 * Parses content/site/local-business.json after required-field checks.
 *
 * @param raw - Parsed content/site/local-business.json.
 * @returns Area served and opening hours.
 * @throws {Error} When a required field is missing or invalid.
 */
export function parseLocalBusiness(raw: unknown): LocalBusinessContent {
  if (typeof raw !== "object" || raw === null) {
    throw new Error("local-business.json must be a JSON object");
  }
  const record = raw as Record<string, unknown>;
  const area = record["areaServed"];
  if (
    !Array.isArray(area) ||
    area.length === 0 ||
    area.some((a) => typeof a !== "string" || a.trim() === "")
  ) {
    throw new Error(
      "local-business.json areaServed must be a non-empty array of strings",
    );
  }
  const hours = record["openingHours"];
  if (!Array.isArray(hours) || hours.length === 0) {
    throw new Error(
      "local-business.json openingHours must be a non-empty array",
    );
  }
  return {
    areaServed: area as string[],
    openingHours: hours.map((h, i) => parseHours(h, i)),
  };
}

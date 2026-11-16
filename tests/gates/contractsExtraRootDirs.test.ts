/**
 * @file contracts layout allows non-slug root folders such as `shared/`.
 */

import { describe, expect, it } from "vitest";

import {
  CONTRACTS_EXTRA_ROOT_DIRS,
  CONTRACTS_SLUG_DIRS,
  PAGE_SLUGS,
} from "../../scripts/architecture/pageSlugs";

describe("contracts extra root dirs", () => {
  it("keeps CONTRACTS_SLUG_DIRS as site plus PAGE_SLUGS only", () => {
    expect([...CONTRACTS_SLUG_DIRS]).toEqual(["site", ...PAGE_SLUGS]);
  });

  it("allows shared as an extra contracts root", () => {
    expect([...CONTRACTS_EXTRA_ROOT_DIRS]).toEqual(["shared"]);
  });
});

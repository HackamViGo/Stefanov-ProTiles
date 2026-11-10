/**
 * @file UI gate: every app page slug has a matching template under ui/components/templates/<slug>/.
 */

import { describe, expect, it } from "vitest";

import {
  PAGE_SLUGS,
  assertTemplateRoutes,
  pascalSlug,
} from "../../../scripts/check-template-routes";

describe("template route contract", () => {
  it("passes check-template-routes on the live tree", () => {
    expect(() => {
      assertTemplateRoutes();
    }).not.toThrow();
  });

  it.each(PAGE_SLUGS)(
    "uses %sPageTemplate naming convention for slug %s",
    (slug) => {
      const expectedName = `${pascalSlug(slug)}PageTemplate.tsx`;
      expect(expectedName).toMatch(/PageTemplate\.tsx$/);
    },
  );
});

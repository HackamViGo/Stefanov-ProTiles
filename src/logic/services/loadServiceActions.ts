/**
 * @file the three end-of-page actions shared by every service page.
 */

import { assertJsonRecord } from "../../contracts/shared/assertJsonRecord";
import type { ServiceDetailActions } from "../../contracts/services/serviceDetailPage";
import { buildCallAction } from "../../contracts/site/siteChrome";
import { readContentJson } from "../shared/readContentJson";
import { readPublicContactInfo } from "../shared/readPublicContact";
import { assertNonEmptyString } from "../site/assertContentStrings";
import { parseNavigationData } from "../site/parseNavigation";

/**
 * Builds the calculator, inspection and call buttons for the end block.
 *
 * The inspection and call strings are the site navigation copy, so they have one source.
 *
 * @returns The actions; `call` is null when no public phone is configured.
 * @throws {Error} When a content file is missing a string.
 */
export function loadServiceActions(): ServiceDetailActions {
  const raw = assertJsonRecord(
    readContentJson("content/services/service-actions.json"),
    "service-actions.json",
  );
  assertNonEmptyString(
    raw["calculatorLabel"],
    "service-actions.json calculatorLabel",
  );
  const navigation = parseNavigationData(
    readContentJson("content/site/navigation.json"),
  );
  return {
    calculatorLabel: raw["calculatorLabel"],
    inspectionHref: navigation.contactHref,
    inspectionLabel: navigation.contactLabel,
    call: buildCallAction(readPublicContactInfo().phone, navigation.callLabel),
  };
}

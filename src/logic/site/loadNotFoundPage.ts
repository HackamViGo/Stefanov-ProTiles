/**
 * @file loads the global not-found page view model.
 */

import type { NotFoundPageViewModel } from "../../contracts/site/notFoundPage";
import { readContentJson } from "../shared/readContentJson";
import { parseNotFoundPage } from "./parseNotFoundPage";

/**
 * Loads not-found copy from Data.
 *
 * @returns Copy and home link for the not-found route.
 */
export function loadNotFoundPage(): NotFoundPageViewModel {
  return parseNotFoundPage(readContentJson("content/site/not-found.json"));
}

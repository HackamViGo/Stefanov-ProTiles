/**
 * @file server actions used by app routes (e.g. not-found).
 */

import { loadNotFoundPage } from "@/logic/site/loadNotFoundPage";

/**
 * Loads not-found copy for `not-found.tsx` without importing logic in that file.
 *
 * @returns Not-found copy for the global 404 route.
 */
export function loadNotFoundPageAction(): ReturnType<typeof loadNotFoundPage> {
  return loadNotFoundPage();
}

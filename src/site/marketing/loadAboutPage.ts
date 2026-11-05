/**
 * @file UI-LOGIC-DATA.md — about route view model.
 */

import type { AboutPageViewModel } from "../../contracts/marketingPages";
import { readContentJson } from "../shared/readContentJson";
import { parseAboutData } from "./parseAboutData";
import { parsePagesData } from "./parsePagesData";

/**
 * Builds the about page view model.
 * {@link readContentJson} {@link parsePagesData} {@link parseAboutData}
 *
 * @returns Page hero and article sections.
 */
export function loadAboutPage(): AboutPageViewModel {
  const pages = parsePagesData(readContentJson("content/page-hero.json"));
  const about = parseAboutData(readContentJson("content/about.json"));
  return {
    hero: pages["about-us"],
    sections: about.sections,
  };
}

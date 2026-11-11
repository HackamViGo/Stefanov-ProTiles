/**
 * @file about-us route view model.
 */

import type { AboutUsPageViewModel } from "../../contracts/about-us/aboutUsPage";
import { readContentJson } from "../shared/readContentJson";
import { parsePagesData } from "../shared/parsePagesData";
import { parseAboutUsData } from "./parseAboutUsData";

/**
 * Builds the about-us page view model.
 * {@link readContentJson} {@link parsePagesData} {@link parseAboutUsData}
 *
 * @returns Hero and story content from JSON.
 */
export function loadAboutUsPage(): AboutUsPageViewModel {
  const pages = parsePagesData(readContentJson("content/site/page-hero.json"));
  return {
    hero: pages["about-us"],
    ...parseAboutUsData(readContentJson("content/about-us/about-us.json")),
  };
}

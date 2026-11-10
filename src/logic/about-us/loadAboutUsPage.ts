/**
 * @file about-us route view model.
 */

import type { AboutUsPageViewModel } from "../../contracts/about-us/aboutUsPage";
import { readContentJson } from "../shared/readContentJson";
import { parseAboutUsData } from "./parseAboutUsData";
import { parsePagesData } from "../shared/parsePagesData";

/**
 * Builds the about-us page view model.
 * {@link readContentJson} {@link parsePagesData} {@link parseAboutUsData}
 *
 * @returns Page hero and article sections.
 */
export function loadAboutUsPage(): AboutUsPageViewModel {
  const pages = parsePagesData(readContentJson("content/site/page-hero.json"));
  const about = parseAboutUsData(
    readContentJson("content/about-us/about-us.json"),
  );
  return {
    hero: pages["about-us"],
    sections: about.sections,
  };
}

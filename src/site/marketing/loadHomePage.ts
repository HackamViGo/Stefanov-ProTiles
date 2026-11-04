/**
 * @file UI-LOGIC-DATA.md — maps Data files to the home template slots.
 */

import { readContentJson } from "../shared/readContentJson";
import { assembleHomePageViewModel } from "./assembleHomePageViewModel";
import {
  parseHomeData,
  parseNavigationData,
  parseProjectsData,
  parseServicesData,
  parseTestimonialsData,
  parseTrustData,
} from "./parseHomeData";

/**
 * Builds the home page view model from Data files.
 * {@link readContentJson} {@link parseNavigationData} {@link parseTrustData}
 * {@link parseServicesData} {@link parseProjectsData} {@link parseTestimonialsData}
 * {@link parseHomeData} {@link assembleHomePageViewModel}
 *
 * @param currentPath - Active route for navigation highlighting.
 * @returns View model for the home template.
 */
export function loadHomePage(currentPath: string) {
  const content = {
    navigation: parseNavigationData(readContentJson("content/navigation.json")),
    trust: parseTrustData(readContentJson("content/trust-points.json")),
    services: parseServicesData(readContentJson("content/services.json")),
    projects: parseProjectsData(readContentJson("content/projects.json")),
    testimonials: parseTestimonialsData(
      readContentJson("content/testimonials.json"),
    ),
    home: parseHomeData(readContentJson("content/home.json")),
  };
  return assembleHomePageViewModel(currentPath, content);
}

/**
 * @file UI-LOGIC-DATA.md — maps Data files to the home template slots.
 */

import type { HomePageViewModel } from "../../contracts/homePage";
import { readContentJson } from "../shared/readContentJson";
import { assembleHomePageViewModel } from "./assembleHomePageViewModel";
import {
  parseHomeData,
  parseProjectsData,
  parseServicesData,
  parseTestimonialsData,
  parseTrustData,
} from "./parseHomeData";

/**
 * Builds the home page view model from Data files.
 * {@link readContentJson} {@link parseTrustData}
 * {@link parseServicesData} {@link parseProjectsData} {@link parseTestimonialsData}
 * {@link parseHomeData} {@link assembleHomePageViewModel}
 *
 * @returns View model for the home template body.
 */
export function loadHomePage(): HomePageViewModel {
  const content = {
    trust: parseTrustData(readContentJson("content/trust-points.json")),
    services: parseServicesData(readContentJson("content/services.json")),
    projects: parseProjectsData(readContentJson("content/projects.json")),
    testimonials: parseTestimonialsData(
      readContentJson("content/testimonials.json"),
    ),
    home: parseHomeData(readContentJson("content/home-hero.json")),
  };
  return assembleHomePageViewModel(content);
}

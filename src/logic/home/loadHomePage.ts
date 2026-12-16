/**
 * @file maps Data files to the home template slots.
 */

import type { HomePageViewModel } from "../../contracts/home/homePage";
import { readContentJson } from "../shared/readContentJson";
import { parseServicesData } from "../services/parseServicesData";
import { assembleHomePageViewModel } from "./assembleHomePageViewModel";
import {
  parseHomeData,
  parseProjectsData,
  parseTestimonialsData,
  parseTrustData,
} from "./parseHomeData";
import { readDeployment } from "./selectVisibleReviews";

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
    trust: parseTrustData(readContentJson("content/home/trust-points.json")),
    services: parseServicesData(
      readContentJson("content/services/services.json"),
    ),
    projects: parseProjectsData(
      readContentJson("content/projects/projects.json"),
    ),
    testimonials: parseTestimonialsData(
      readContentJson("content/home/testimonials.json"),
    ),
    home: parseHomeData(readContentJson("content/home/home-hero.json")),
  };
  return assembleHomePageViewModel(content, readDeployment(process.env));
}

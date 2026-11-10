/**
 * @file services route view model.
 */

import type { ServicesPageViewModel } from "../../contracts/services/servicesPage";
import { readContentJson } from "../shared/readContentJson";
import { mapServiceItems } from "../site/mapCatalogItems";
import { parsePagesData } from "../shared/parsePagesData";
import { parseServicesData } from "./parseServicesData";

/**
 * Builds the services page view model.
 * {@link readContentJson} {@link parsePagesData} {@link parseServicesData}
 * {@link mapServiceItems}
 *
 * @returns Page hero and service cards.
 */
export function loadServicesPage(): ServicesPageViewModel {
  const pages = parsePagesData(readContentJson("content/site/page-hero.json"));
  const services = parseServicesData(
    readContentJson("content/services/services.json"),
  );
  return {
    hero: pages.services,
    items: mapServiceItems(services.items),
  };
}

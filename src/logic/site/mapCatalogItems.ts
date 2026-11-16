/**
 * @file maps catalog JSON rows to service card props.
 */

import { formatStepNumber } from "../shared/readContentJson";
import type { parseProjectsData } from "../home/parseHomeData";
import type { parseServicesData } from "../services/parseServicesData";

type ProjectCatalogItem = ReturnType<typeof parseProjectsData>["items"][number];
type ServiceCatalogItem = ReturnType<typeof parseServicesData>["items"][number];

type CatalogCardFields = {
  href: string;
  title: string;
  summary: string;
  photoSrc: string;
  photoAlt: string;
};

/**
 * Maps shared catalog row fields to card props.
 *
 * @param item - Catalog row with href, titles, and photo fields.
 * @param index - Zero-based card index for the step number.
 * @returns Shared card props for the services grid layout.
 */
function mapCatalogCardFields(item: CatalogCardFields, index: number) {
  return {
    href: item.href,
    number: formatStepNumber(index),
    title: item.title,
    text: item.summary,
    photoSrc: item.photoSrc,
    photoAlt: item.photoAlt,
  };
}

/**
 * Maps project catalog rows to gallery card props.
 *
 * @param items - Parsed project items.
 * @returns Card props for the services grid layout.
 */
export function mapProjectItems(items: ProjectCatalogItem[]) {
  return items.map((item, index) => ({
    ...mapCatalogCardFields(item, index),
    ...(item.tall === true ? { tall: true as const } : {}),
  }));
}

/**
 * Maps service catalog rows to card props.
 *
 * @param items - Parsed service items.
 * @returns Card props for the services grid layout.
 */
export function mapServiceItems(items: ServiceCatalogItem[]) {
  return items.map((item, index) => mapCatalogCardFields(item, index));
}

/**
 * Builds the footer copyright line.
 *
 * @param companyName - Legal name from home footer data.
 * @returns The copyright string.
 */
export function formatFooterYear(companyName: string): string {
  return `© ${String(new Date().getFullYear())} ${companyName}`;
}

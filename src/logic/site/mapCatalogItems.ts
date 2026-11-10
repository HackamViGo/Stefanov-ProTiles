/**
 * @file maps catalog JSON rows to service card props.
 */

import { formatStepNumber } from "../shared/readContentJson";
import type { parseProjectsData } from "../home/parseHomeData";
import type { parseServicesData } from "../services/parseServicesData";

type ProjectCatalogItem = ReturnType<typeof parseProjectsData>["items"][number];
type ServiceCatalogItem = ReturnType<typeof parseServicesData>["items"][number];

/**
 * Maps project catalog rows to gallery card props.
 *
 * @param items - Parsed project items.
 * @returns Card props for the services grid layout.
 */
export function mapProjectItems(items: ProjectCatalogItem[]) {
  return items.map((item, index) => ({
    href: item.href,
    number: formatStepNumber(index),
    title: item.title,
    text: item.summary,
    photoSrc: item.photoSrc,
    photoAlt: item.photoAlt,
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
  return items.map((item, index) => ({
    href: item.href,
    number: formatStepNumber(index),
    title: item.title,
    text: item.summary,
    photoSrc: item.photoSrc,
    photoAlt: item.photoAlt,
  }));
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

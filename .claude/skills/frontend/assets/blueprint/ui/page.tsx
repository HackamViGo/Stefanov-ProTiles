// Page (route root) — Test: one loader call, one template; no atoms/molecules/organisms (ARCHITECTURE.md).
// SOURCE: src/app/home/page.tsx — metadata + load + template seam.
import type { ReactElement } from "react";
import type { Metadata } from "next";
import { EXAMPLE_PageTemplate } from "./Template";
import { loadEXAMPLEPage } from "../logic/loader";

export function generateMetadata(): Metadata {
  return { title: "EXAMPLE_DOCUMENT_TITLE" };
}

export default function EXAMPLE_Page(): ReactElement {
  return <EXAMPLE_PageTemplate {...loadEXAMPLEPage()} />;
}

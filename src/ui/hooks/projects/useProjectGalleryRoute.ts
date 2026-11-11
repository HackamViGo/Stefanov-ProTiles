/**
 * @file client URL sync for `/projects` and `/projects/<slug>`.
 */

"use client";

import { useCallback, useEffect, useRef } from "react";
import type { ProjectGalleryCollection } from "@/contracts/projects/projectsGallery";
import {
  buildProjectGalleryPath,
  parseProjectSlugFromPathname,
} from "./projectsGalleryStateMath";

/**
 * Keeps selection aligned with path URLs via `history.pushState` / `popstate`.
 *
 * @param params - Collections, selection state, and close handler.
 */
export function useProjectGalleryRoute(params: {
  collections: ProjectGalleryCollection[];
  initialOpenSlug?: string | null;
  selectedId: string | null;
  setSelectedIdAction: (id: string | null) => void;
  closeSelectionAction: () => void;
}): void {
  const {
    collections,
    initialOpenSlug,
    selectedId,
    setSelectedIdAction,
    closeSelectionAction,
  } = params;
  const slugById = useCallback(
    (id: string | null): string | null => {
      if (!id) return null;
      return collections.find((entry) => entry.id === id)?.slug ?? null;
    },
    [collections],
  );
  const idBySlug = useCallback(
    (slug: string | null): string | null => {
      if (!slug) return null;
      return collections.find((entry) => entry.slug === slug)?.id ?? null;
    },
    [collections],
  );
  const skipNextPushRef = useRef(false);
  const hydratedRef = useRef(false);

  useEffect(() => {
    if (hydratedRef.current) return;
    hydratedRef.current = true;
    const fromPath = parseProjectSlugFromPathname(window.location.pathname);
    const slug = fromPath ?? initialOpenSlug ?? null;
    const id = idBySlug(slug);
    if (id) setSelectedIdAction(id);
  }, [idBySlug, initialOpenSlug, setSelectedIdAction]);

  useEffect(() => {
    if (!hydratedRef.current) return;
    if (skipNextPushRef.current) {
      skipNextPushRef.current = false;
      return;
    }
    const slug = slugById(selectedId);
    const target = buildProjectGalleryPath(slug);
    if (window.location.pathname === target) return;
    window.history.pushState({ projectGallerySlug: slug }, "", target);
  }, [selectedId, slugById]);

  useEffect(() => {
    const onPopState = () => {
      skipNextPushRef.current = true;
      const slug = parseProjectSlugFromPathname(window.location.pathname);
      if (!slug) {
        closeSelectionAction();
        return;
      }
      const id = idBySlug(slug);
      if (id) setSelectedIdAction(id);
      else closeSelectionAction();
    };
    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("popstate", onPopState);
    };
  }, [closeSelectionAction, idBySlug, setSelectedIdAction]);
}

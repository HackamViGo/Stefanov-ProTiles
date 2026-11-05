/**
 * @file DESIGN-SYSTEM.md — stores light, dark, or system and resolves it before paint.
 */

import type { ThemeChoice } from "../contracts/themeChoice";

export type { ThemeChoice };

const storageKey = "stefanov-theme";

/**
 * Reads the saved choice.
 *
 * @returns The stored choice, or system when nothing valid is saved.
 */
export function readThemeChoice(): ThemeChoice {
  const stored = window.localStorage.getItem(storageKey);
  if (stored === "light" || stored === "dark" || stored === "system")
    return stored;
  return "system";
}

/**
 * Saves a choice and sets the resolved theme on the document.
 *
 * @param choice - Light, dark, or system.
 */
export function applyThemeChoice(choice: ThemeChoice): void {
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const resolved =
    choice === "system" ? (systemDark ? "dark" : "light") : choice;
  document.documentElement.dataset["theme"] = resolved;
  document.documentElement.dataset["themeChoice"] = choice;
  window.localStorage.setItem(storageKey, choice);
}

/** Inline boot script. It runs before paint so the first frame uses the saved choice. */
export const themeBootScript = `(function(){try{var stored=localStorage.getItem("${storageKey}");var choice=stored==="light"||stored==="dark"||stored==="system"?stored:"system";var dark=window.matchMedia("(prefers-color-scheme: dark)").matches;var theme=choice==="system"?(dark?"dark":"light"):choice;var root=document.documentElement;root.dataset.theme=theme;root.dataset.themeChoice=choice;}catch(e){document.documentElement.dataset.theme="light";document.documentElement.dataset.themeChoice="system";}})();`;

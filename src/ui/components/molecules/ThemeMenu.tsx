/**
 * @file theme button and the three choices.
 */
"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactElement,
} from "react";
import type { ThemeChoice } from "@/contracts/site/themeChoice";
import {
  applyThemeChoice,
  readThemeChoice,
} from "@/ui/hooks/site/useThemeChoice";
import { ThemeMenuIcon } from "../atoms/ThemeMenuIcon";

/**
 * Renders the theme button and its panel.
 *
 * @param props - Labels from Data and optional class name.
 * @returns Light, dark, and system theme picker control.
 */
export function ThemeMenu(props: {
  className?: string;
  menuLabel: string;
  choiceLabel: string;
  options: { id: ThemeChoice; label: string }[];
}): ReactElement {
  const menuId = useId();
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState<ThemeChoice>("system");
  const rootRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => {
    setOpen(false);
  }, []);

  useEffect(() => {
    // localStorage exists only in the browser; reading it during render would break hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time post-mount read of an external store
    setChoice(readThemeChoice());
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event: PointerEvent): void => {
      if (!rootRef.current?.contains(event.target as Node)) close();
    };
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, close]);

  return (
    <div className={`theme-menu ${props.className ?? ""}`.trim()} ref={rootRef}>
      <button
        type="button"
        className="theme-menu__trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={props.menuLabel}
        onClick={() => {
          setOpen((current) => !current);
        }}
      >
        <span className="theme-menu__icon" aria-hidden="true">
          <ThemeMenuIcon mode={choice} />
        </span>
      </button>
      {open ? (
        <ul
          className="theme-menu__panel"
          id={menuId}
          role="menu"
          aria-label={props.choiceLabel}
        >
          {props.options.map((option) => (
            <li key={option.id} role="none">
              <button
                type="button"
                role="menuitemradio"
                aria-checked={choice === option.id}
                className="theme-menu__option"
                onClick={() => {
                  applyThemeChoice(option.id);
                  setChoice(option.id);
                  close();
                }}
              >
                <span className="theme-menu__icon" aria-hidden="true">
                  <ThemeMenuIcon mode={option.id} />
                </span>
                <span>{option.label}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

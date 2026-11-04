/**
 * @file DESIGN-SYSTEM.md — theme button and the three choices.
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
import {
  applyThemeChoice,
  readThemeChoice,
  type ThemeChoice,
} from "../../hooks/useThemeChoice";

const options: { id: ThemeChoice; label: string }[] = [
  { id: "light", label: "Светла" },
  { id: "dark", label: "Тъмна" },
  { id: "system", label: "Системна" },
];

function ThemeIcon(props: { mode: ThemeChoice }): ReactElement {
  if (props.mode === "light") {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="5" fill="currentColor" />
        <g stroke="currentColor" strokeWidth="1.5">
          <line x1="12" y1="1" x2="12" y2="4" />
          <line x1="12" y1="20" x2="12" y2="23" />
          <line x1="4.22" y1="4.22" x2="6.34" y2="6.34" />
          <line x1="17.66" y1="17.66" x2="19.78" y2="19.78" />
          <line x1="1" y1="12" x2="4" y2="12" />
          <line x1="20" y1="12" x2="23" y2="12" />
          <line x1="4.22" y1="19.78" x2="6.34" y2="17.66" />
          <line x1="17.66" y1="6.34" x2="19.78" y2="4.22" />
        </g>
      </svg>
    );
  }
  if (props.mode === "dark") {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="currentColor"
          fillRule="evenodd"
          clipRule="evenodd"
          d="M11.78 2.25a.75.75 0 0 1 .73.568 8.25 8.25 0 0 0 9.44 9.44.75.75 0 0 1 .568.73 10.5 10.5 0 1 1-10.738-10.738Z"
        />
      </svg>
    );
  }
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <rect
        x="3"
        y="4"
        width="18"
        height="13"
        rx="2"
        stroke="currentColor"
        fill="none"
        strokeWidth="1.5"
      />
      <line
        x1="8"
        y1="20"
        x2="16"
        y2="20"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
}

/**
 * Renders the theme button and its panel.
 *
 * @param props - Optional class name from the header layout.
 * @returns The theme menu molecule.
 */
export function ThemeMenu(props: { className?: string }): ReactElement {
  const menuId = useId();
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState<ThemeChoice>("system");
  const rootRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => {
    setOpen(false);
  }, []);

  useEffect(() => {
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
        aria-label="Тема"
        onClick={() => {
          setOpen((current) => !current);
        }}
      >
        <span className="theme-menu__icon" aria-hidden="true">
          <ThemeIcon mode={choice} />
        </span>
      </button>
      {open ? (
        <ul
          className="theme-menu__panel"
          id={menuId}
          role="menu"
          aria-label="Избор на тема"
        >
          {options.map((option) => (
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
                  <ThemeIcon mode={option.id} />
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

"use client";

import { useSyncExternalStore } from "react";

type Theme = "auto" | "light" | "dark";

const THEME_STORAGE_KEY = "theme";
const THEME_BEFORE_HYDRATION: Theme = "auto";

const OPTIONS: { value: Theme; glyph: string; label: string }[] = [
  { value: "auto", glyph: "A", label: "Match system theme" },
  { value: "light", glyph: "☀", label: "Light theme" },
  { value: "dark", glyph: "☾", label: "Dark theme" }
];

const isTheme = (value: string | null): value is Theme => OPTIONS.some((option) => option.value === value);

const withLocalStorageIfAvailable = <T,>(access: (storage: Storage) => T, fallback: T): T => {
  try {
    return access(localStorage);
  } catch {
    return fallback;
  }
};

const themeListeners = new Set<() => void>();
let themeChosenThisPageView: Theme | undefined;

const subscribeToThemeChoice = (listener: () => void): (() => void) => {
  themeListeners.add(listener);
  return () => themeListeners.delete(listener);
};

const readStoredTheme = (): Theme =>
  withLocalStorageIfAvailable((storage) => {
    const stored = storage.getItem(THEME_STORAGE_KEY);
    return isTheme(stored) ? stored : THEME_BEFORE_HYDRATION;
  }, THEME_BEFORE_HYDRATION);

const currentTheme = (): Theme => themeChosenThisPageView ?? readStoredTheme();

const applyToDocument = (theme: Theme): void => {
  if (theme === "auto") document.documentElement.removeAttribute("data-theme");
  else document.documentElement.setAttribute("data-theme", theme);
};

const chooseTheme = (theme: Theme): void => {
  themeChosenThisPageView = theme;
  applyToDocument(theme);
  withLocalStorageIfAvailable((storage) => storage.setItem(THEME_STORAGE_KEY, theme), undefined);
  themeListeners.forEach((listener) => listener());
};

type ThemeToggleProps = { compact?: boolean };

export const ThemeToggle = ({ compact = false }: ThemeToggleProps): React.JSX.Element => {
  const theme = useSyncExternalStore(subscribeToThemeChoice, currentTheme, () => THEME_BEFORE_HYDRATION);
  const size = compact ? "h-[18px] w-5 text-[9px]" : "h-5 w-[22px] text-[10px]";

  return (
    <div className="flex gap-0.5 rounded-full border border-line-strong p-0.5" role="group" aria-label="Theme">
      {OPTIONS.map((option) => {
        const active = theme === option.value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => chooseTheme(option.value)}
            aria-label={option.label}
            aria-pressed={active}
            className={`grid place-items-center rounded-full font-mono font-medium transition-colors duration-150 ${size} ${
              active ? "bg-tint text-fg" : "text-fg-muted hover:text-fg"
            }`}
          >
            {option.glyph}
          </button>
        );
      })}
    </div>
  );
};

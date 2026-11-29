"use client";

import { useSyncExternalStore } from "react";

type Theme = "light" | "dark";

const THEME_STORAGE_KEY = "theme";
const SYSTEM_DARK_QUERY = "(prefers-color-scheme: dark)";

const OPTIONS: { value: Theme; glyph: string; label: string }[] = [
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

const subscribeToTheme = (listener: () => void): (() => void) => {
  const systemDark = window.matchMedia(SYSTEM_DARK_QUERY);
  themeListeners.add(listener);
  systemDark.addEventListener("change", listener);
  return () => {
    themeListeners.delete(listener);
    systemDark.removeEventListener("change", listener);
  };
};

const readStoredTheme = (): Theme | null =>
  withLocalStorageIfAvailable((storage) => {
    const stored = storage.getItem(THEME_STORAGE_KEY);
    return isTheme(stored) ? stored : null;
  }, null);

const systemTheme = (): Theme => (window.matchMedia(SYSTEM_DARK_QUERY).matches ? "dark" : "light");

const currentTheme = (): Theme => themeChosenThisPageView ?? readStoredTheme() ?? systemTheme();

const chooseTheme = (theme: Theme): void => {
  themeChosenThisPageView = theme;
  document.documentElement.setAttribute("data-theme", theme);
  withLocalStorageIfAvailable((storage) => storage.setItem(THEME_STORAGE_KEY, theme), undefined);
  themeListeners.forEach((listener) => listener());
};

export const ThemeToggle = (): React.JSX.Element => {
  const theme = useSyncExternalStore(subscribeToTheme, currentTheme, () => null);

  return (
    <div className="flex rounded-full border border-line p-[3px]" role="group" aria-label="Theme">
      {OPTIONS.map((option) => {
        const active = theme === option.value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => chooseTheme(option.value)}
            aria-label={option.label}
            aria-pressed={active}
            className="group -my-[5px] grid size-11 cursor-pointer place-items-center"
          >
            <span
              aria-hidden
              className={`grid h-[34px] w-10 place-items-center rounded-full font-mono text-label tracking-normal transition-colors duration-150 ${
                active ? "bg-line text-fg" : "text-fg-muted group-hover:text-fg"
              }`}
            >
              {option.glyph}
            </span>
          </button>
        );
      })}
    </div>
  );
};

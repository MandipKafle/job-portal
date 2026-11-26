export const THEME_KEY = "hw_theme";
export type Theme = "dark" | "light";

type ThemeListener = () => void;

const listeners = new Set<ThemeListener>();

/**
 * The product is designed light-first. Dark mode is opt-in so the first visit
 * shows the intended editorial look instead of the default "AI dark mode".
 */
export function getInitialTheme(): Theme {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === "light" || stored === "dark") return stored;
    return "light";
  } catch {
    return "light";
  }
}

export function applyTheme(theme: Theme) {
  try {
    const root = document.documentElement;

    root.classList.remove("theme-dark");
    root.classList.remove("theme-light");
    root.classList.add(`theme-${theme}`);
    root.setAttribute("data-theme", theme);
    root.style.colorScheme = theme;

    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Silently fail in restricted contexts.
  }

  listeners.forEach((listener) => listener());
}

export function toggleTheme(current: Theme | null) {
  const next = current === "light" ? "dark" : "light";
  applyTheme(next);
  return next;
}

/** Read the theme from the DOM so server and client can share one source. */
export function getThemeSnapshot(): Theme {
  if (typeof document === "undefined") return "light";
  return document.documentElement.classList.contains("theme-dark")
    ? "dark"
    : "light";
}

export function getServerThemeSnapshot(): Theme {
  return "light";
}

export function subscribeToTheme(listener: ThemeListener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

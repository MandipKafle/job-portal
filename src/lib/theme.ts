export const THEME_KEY = "hw_theme";
export type Theme = "dark" | "light";

export function getInitialTheme(): Theme {
  try {
    const stored = localStorage.getItem(THEME_KEY) as Theme | null;
    if (stored === "light" || stored === "dark") return stored;
    // fallback: prefer dark if user prefers-color-scheme
    if (
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
    )
      return "dark";
    return "light";
  } catch (e) {
    return "dark";
  }
}

export function applyTheme(theme: Theme) {
  try {
    const root = document.documentElement;

    // Remove both classes first
    root.classList.remove("theme-dark");
    root.classList.remove("theme-light");

    // Add the new theme class
    root.classList.add(`theme-${theme}`);

    // Also set data attribute as backup
    root.setAttribute("data-theme", theme);

    localStorage.setItem(THEME_KEY, theme);
  } catch (e) {
    // Silently fail
  }
}

export function toggleTheme(current: Theme | null) {
  const next = current === "light" ? "dark" : "light";
  applyTheme(next);
  return next;
}

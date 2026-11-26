"use client";

import { useLayoutEffect } from "react";
import { THEME_KEY } from "@/lib/theme";

/**
 * Optional client-side theme initializer for contexts where the inline head
 * script is not available. The root layout uses an inline script to avoid a
 * flash before paint.
 */
export default function ThemeInitializer() {
  useLayoutEffect(() => {
    try {
      const stored = localStorage.getItem(THEME_KEY);
      const root = document.documentElement;
      const theme = stored === "dark" ? "dark" : "light";

      root.classList.remove("theme-light", "theme-dark");
      root.classList.add(`theme-${theme}`);
      root.setAttribute("data-theme", theme);
      root.style.colorScheme = theme;
    } catch {
      // Silently fail in SSR context.
    }
  }, []);

  return null;
}

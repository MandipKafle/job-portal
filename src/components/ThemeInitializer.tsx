"use client";

import { useLayoutEffect } from "react";

export default function ThemeInitializer() {
  useLayoutEffect(() => {
    try {
      const THEME_KEY = "hw_theme";
      const stored = localStorage.getItem(THEME_KEY);
      const root = document.documentElement;

      if (stored === "light") {
        root.classList.add("theme-light");
        root.classList.remove("theme-dark");
      } else if (stored === "dark") {
        root.classList.add("theme-dark");
        root.classList.remove("theme-light");
      } else if (
        window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches
      ) {
        root.classList.add("theme-dark");
      } else {
        root.classList.add("theme-light");
      }
    } catch (e) {
      // Silently fail in SSR context
    }
  }, []);

  return null;
}

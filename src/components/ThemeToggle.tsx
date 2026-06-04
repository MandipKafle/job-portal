"use client";

import { useLayoutEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";
import { getInitialTheme, applyTheme, toggleTheme, Theme } from "@/lib/theme";

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme | null>(null);
  const [mounted, setMounted] = useState(false);

  // Initialize theme on mount - uses useLayoutEffect to run before paint
  useLayoutEffect(() => {
    try {
      const t = getInitialTheme();
      setTheme(t);
      applyTheme(t);
      setMounted(true);
    } catch (e) {
      setMounted(true);
    }
  }, []);

  const handleToggle = () => {
    if (theme) {
      const next = toggleTheme(theme);
      setTheme(next);
    }
  };

  // Prevent hydration mismatch by not rendering until mounted
  if (!mounted) {
    return (
      <button
        disabled
        className="p-2 rounded-lg opacity-50 cursor-not-allowed"
        aria-label="Loading theme toggle"
      >
        <Sun className="w-5 h-5" aria-hidden="true" />
      </button>
    );
  }

  return (
    <button
      onClick={handleToggle}
      className="p-2 rounded-lg bg-card hover:bg-card-secondary transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-background focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed"
      title={
        theme === "light" ? "Switch to dark theme" : "Switch to light theme"
      }
      aria-label={
        theme === "light" ? "Switch to dark theme" : "Switch to light theme"
      }
      aria-pressed={theme === "dark"}
    >
      {theme === "light" ? (
        <Moon
          className="w-5 h-5 text-primary transition-transform duration-200"
          aria-hidden="true"
        />
      ) : (
        <Sun
          className="w-5 h-5 text-primary transition-transform duration-200"
          aria-hidden="true"
        />
      )}
    </button>
  );
}

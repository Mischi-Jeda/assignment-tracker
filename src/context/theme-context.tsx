// src/context/theme-context.tsx
import { Colors } from "@/styles/shared";
import React, { createContext, useContext, useMemo, useState } from "react";

export interface AppTheme {
  isDark: boolean;
  pageBg: string;
  cardBg: string;
  inputBg: string;
  borderLight: string;
  textPrimary: string;
  textSecondary: string;
  textMedium: string;
  textMuted: string;
  primary: string;
  primaryLight: string;
  danger: string;
  warning: string;
  success: string;
  navBg: string;
  navBorder: string;
  navActive: string;
  navActiveIcon: string;
  navInactiveIcon: string;
}

const LIGHT_THEME: AppTheme = {
  isDark: false,
  pageBg: Colors.pageBg,
  cardBg: Colors.cardBg,
  inputBg: Colors.inputBg,
  borderLight: Colors.borderLight,
  textPrimary: Colors.textPrimary,
  textSecondary: Colors.textSecondary,
  textMedium: Colors.textMedium,
  textMuted: Colors.textMuted,
  primary: Colors.primary,
  primaryLight: Colors.primaryLight,
  danger: Colors.danger,
  warning: Colors.warning,
  success: Colors.success,
  navBg: Colors.navBg,
  navBorder: Colors.navBorder,
  navActive: Colors.navActive,
  navActiveIcon: Colors.navActiveIcon,
  navInactiveIcon: Colors.navInactiveIcon,
};

const DARK_THEME: AppTheme = {
  isDark: true,
  pageBg: "#0f172a",
  cardBg: "#1e293b",
  inputBg: "#334155",
  borderLight: "#334155",
  textPrimary: "#f8fafc",
  textSecondary: "#94a3b8",
  textMedium: "#cbd5e1",
  textMuted: "#94a3b8",
  primary: "#3b82f6",
  primaryLight: "#1e3a8a",
  danger: "#ef4444",
  warning: "#f59e0b",
  success: "#22c55e",
  navBg: "#1e293b",
  navBorder: "#334155",
  navActive: "#1e3a8a",
  navActiveIcon: "#60a5fa",
  navInactiveIcon: "#94a3b8",
};

interface ThemeContextValue {
  isDarkMode: boolean;
  setIsDarkMode: (value: boolean) => void;
  toggleTheme: () => void;
  theme: AppTheme;
}

const ThemeContext = createContext<ThemeContextValue>({
  isDarkMode: false,
  setIsDarkMode: () => {},
  toggleTheme: () => {},
  theme: LIGHT_THEME,
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [isDarkMode, setIsDarkMode] = useState(false);

  const value = useMemo(
    () => ({
      isDarkMode,
      setIsDarkMode,
      toggleTheme: () => setIsDarkMode((prev) => !prev),
      theme: isDarkMode ? DARK_THEME : LIGHT_THEME,
    }),
    [isDarkMode],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useAppTheme() {
  return useContext(ThemeContext);
}

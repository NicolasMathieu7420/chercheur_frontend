import React, { createContext, useContext, useMemo, useState } from "react";
import { useColorScheme } from "react-native";
import {
  ColorScheme,
  ThemeColors,
  palette,
  spacing,
  radius,
  typography,
  shadows,
  fontFamily,
  controlHeight,
} from "./tokens";

export type ThemeMode = "system" | ColorScheme;

export interface Theme {
  scheme: ColorScheme;
  colors: ThemeColors;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
  shadows: (typeof shadows)[ColorScheme];
  fontFamily: typeof fontFamily;
  controlHeight: typeof controlHeight;
}

interface ThemeContextValue {
  theme: Theme;
  /** Réglage choisi : 'system' suit le téléphone. */
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  /** Bascule clair ⇄ sombre (quitte le mode système). */
  toggle: () => void;
}

export function buildTheme(scheme: ColorScheme): Theme {
  return {
    scheme,
    colors: palette[scheme],
    spacing,
    radius,
    typography,
    shadows: shadows[scheme],
    fontFamily,
    controlHeight,
  };
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export interface ThemeProviderProps {
  /** Mode de départ. Par défaut : 'system'. */
  initialMode?: ThemeMode;
  children: React.ReactNode;
}

export function ThemeProvider({
  initialMode = "system",
  children,
}: ThemeProviderProps) {
  const system = useColorScheme();
  const [mode, setMode] = useState<ThemeMode>(initialMode);
  const scheme: ColorScheme =
    mode === "system" ? (system === "dark" ? "dark" : "light") : mode;

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme: buildTheme(scheme),
      mode,
      setMode,
      toggle: () => setMode(scheme === "dark" ? "light" : "dark"),
    }),
    [scheme, mode],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

function useThemeContext(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx)
    throw new Error("useTheme() doit être utilisé sous <ThemeProvider>.");
  return ctx;
}
// Thème réservé aux quatre écrans étoilés
export function StarryThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const currentTheme = useThemeContext();

  return (
    <ThemeContext.Provider
      value={{
        ...currentTheme,
        theme: {
          ...currentTheme.theme,
          colors: {
            ...currentTheme.theme.colors,
            bg: "#0A0B22",
            text: "#FFFFFF",
            textMuted: "#FFFFFF",
            onPrimary: "#FFFFFF",
          },
        },
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}
/** Le thème courant : couleurs, espacements, typo… */
export function useTheme(): Theme {
  return useThemeContext().theme;
}

/** Lire / changer le mode (clair, sombre, système). */
export function useThemeMode() {
  const { mode, setMode, toggle, theme } = useThemeContext();
  return { mode, setMode, toggle, scheme: theme.scheme };
}

/**
 * Crée des styles qui dépendent du thème, recalculés seulement quand il change.
 *   const styles = useThemedStyles(t => ({ box: { backgroundColor: t.colors.surface } }));
 */
export function useThemedStyles<T>(factory: (theme: Theme) => T): T {
  const theme = useTheme();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => factory(theme), [theme]);
}

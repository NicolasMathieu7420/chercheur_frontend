/**
 * UI Kit — jetons de design (miroir de tokens.json du design system).
 * Ne mettez jamais de couleur en dur dans un écran : passez par useTheme().colors.
 */

export type ColorScheme = "light" | "dark";

export const palette = {
  light: {
    bg: "#E1DAEE",
    surface: "#ffffff",
    surfaceSunken: "#efede8",
    border: "#d9d5cd",
    borderStrong: "#868b87",
    text: "#211545",
    textMuted: "#5b605d",
    primary: "#845AD6",
    primaryHover: "#9166A1",
    onPrimary: "#211545",
    primarySoft: "#CFB0CF",
    tabBar: "#B46EA6",
    quizBox: "#CFB0CF",
    inputBackground: "#A187D7",
    star: "#FFD700",
    pressed: "#9166A1",
    danger: "#b42318",
    dangerHover: "#912018",
    onDanger: "#ffffff",
    focus: "#845AD6",
    overlay: "rgba(17, 20, 19, 0.45)",
  },
  dark: {
    bg: "#E1DAEE",
    surface: "#191d1c",
    surfaceSunken: "#0b0d0d",
    border: "#323936",
    borderStrong: "#6c7672",
    text: "#edf0ee",
    textMuted: "#a2aba7",
    primary: "#845AD6",
    primaryHover: "#9166A1",
    onPrimary: "#211545",
    primarySoft: "#CFB0CF",
    tabBar: "#B46EA6",
    quizBox: "#CFB0CF",
    inputBackground: "#A187D7",
    star: "#FFD700",
    pressed: "#9166A1",
    danger: "#f97066",
    dangerHover: "#fda29b",
    onDanger: "#2a0a07",
    focus: "#845AD6",
    overlay: "rgba(0, 0, 0, 0.6)",
  },
} as const;

export type ThemeColors = { [K in keyof typeof palette.light]: string };

export const spacing = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  6: 24,
  8: 32,
} as const;

export const radius = {
  sm: 6,
  md: 10,
  lg: 16,
  full: 999,
} as const;

/** Noms des polices une fois chargées (voir fonts.ts). */
export const fontFamily = {
  regular: "Manrope_400Regular",
  medium: "Manrope_500Medium",
  semibold: "Manrope_600SemiBold",
  bold: "Manrope_700Bold",
  extrabold: "Manrope_800ExtraBold",
  mono: "JetBrainsMono_400Regular",
} as const;

/**
 * Échelle typographique. En React Native, la graisse vient du fichier de police
 * (fontFamily), pas de fontWeight — sinon Android ignore la police chargée.
 */
export const typography = {
  display: {
    fontFamily: fontFamily.extrabold,
    fontSize: 48,
    lineHeight: 52,
    letterSpacing: -0.96,
  },
  h1: {
    fontFamily: fontFamily.bold,
    fontSize: 36,
    lineHeight: 44,
    letterSpacing: -0.36,
  },
  h2: { fontFamily: fontFamily.bold, fontSize: 28, lineHeight: 36 },
  h3: { fontFamily: fontFamily.semibold, fontSize: 20, lineHeight: 28 },
  bodyLg: { fontFamily: fontFamily.regular, fontSize: 18, lineHeight: 28 },
  body: { fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 24 },
  bodySm: { fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  label: { fontFamily: fontFamily.semibold, fontSize: 14, lineHeight: 20 },
  caption: {
    fontFamily: fontFamily.medium,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.24,
  },
  code: { fontFamily: fontFamily.mono, fontSize: 14, lineHeight: 20 },
} as const;

export type TypographyVariant = keyof typeof typography;

/** Ombres : iOS (shadow*) + Android (elevation). */
export const shadows = {
  light: {
    sm: {
      shadowColor: "#1d1f1e",
      shadowOpacity: 0.08,
      shadowRadius: 6,
      shadowOffset: { width: 0, height: 2 },
      elevation: 2,
    },
    md: {
      shadowColor: "#1d1f1e",
      shadowOpacity: 0.12,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 6 },
      elevation: 6,
    },
  },
  dark: {
    sm: {
      shadowColor: "#000000",
      shadowOpacity: 0.4,
      shadowRadius: 6,
      shadowOffset: { width: 0, height: 2 },
      elevation: 2,
    },
    md: {
      shadowColor: "#000000",
      shadowOpacity: 0.5,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 6 },
      elevation: 6,
    },
  },
} as const;

/** Hauteurs partagées par boutons et champs, pour les aligner. */
export const controlHeight = { sm: 32, md: 40, lg: 48 } as const;
export type ControlSize = keyof typeof controlHeight;

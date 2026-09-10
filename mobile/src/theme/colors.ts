/** Ported from stitch_mapeamento_de_pessoas_desaparecidas/esperan_a_viva/DESIGN.md */
export const colors = {
  surface: "#fff8f6",
  surfaceDim: "#e1d8d6",
  surfaceBright: "#fff8f6",
  surfaceContainerLowest: "#ffffff",
  surfaceContainerLow: "#fbf2f0",
  surfaceContainer: "#f5ecea",
  surfaceContainerHigh: "#efe6e4",
  surfaceContainerHighest: "#e9e1df",

  onSurface: "#1e1b1a",
  onSurfaceVariant: "#564338",
  inverseSurface: "#342f2e",
  inverseOnSurface: "#f8efed",
  outline: "#897267",
  outlineVariant: "#ddc1b3",

  primary: "#903f00",
  onPrimary: "#ffffff",
  primaryContainer: "#b45309",
  onPrimaryContainer: "#fff1eb",
  primaryFixed: "#ffdbca",
  onPrimaryFixed: "#331200",

  secondary: "#006c49",
  onSecondary: "#ffffff",
  secondaryContainer: "#6cf8bb",
  onSecondaryContainer: "#00714d",
  secondaryFixed: "#6ffbbe",
  onSecondaryFixed: "#002113",

  tertiary: "#9f3000",
  onTertiary: "#ffffff",
  tertiaryContainer: "#c5430f",
  onTertiaryContainer: "#fff1ed",
  tertiaryFixed: "#ffdbd0",
  onTertiaryFixedVariant: "#832600",

  error: "#ba1a1a",
  onError: "#ffffff",
  errorContainer: "#ffdad6",
  onErrorContainer: "#93000a",

  background: "#fff8f6",
  onBackground: "#1e1b1a",
} as const;

export type ColorToken = keyof typeof colors;

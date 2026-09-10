export const fontFamily = {
  regular: "PlusJakartaSans_400Regular",
  medium: "PlusJakartaSans_500Medium",
  semiBold: "PlusJakartaSans_600SemiBold",
  bold: "PlusJakartaSans_700Bold",
};

export const typography = {
  displayLg: { fontFamily: fontFamily.bold, fontSize: 30, lineHeight: 38 },
  headlineLg: { fontFamily: fontFamily.semiBold, fontSize: 24, lineHeight: 32 },
  headlineMd: { fontFamily: fontFamily.semiBold, fontSize: 22, lineHeight: 30 },
  headlineSm: { fontFamily: fontFamily.semiBold, fontSize: 18, lineHeight: 26 },
  bodyLg: { fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 24 },
  bodyMd: { fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 22 },
  bodySm: { fontFamily: fontFamily.regular, fontSize: 12, lineHeight: 18 },
  labelLg: { fontFamily: fontFamily.semiBold, fontSize: 14, lineHeight: 20 },
  labelMd: { fontFamily: fontFamily.semiBold, fontSize: 12, lineHeight: 16 },
  labelSm: { fontFamily: fontFamily.medium, fontSize: 11, lineHeight: 14 },
} as const;

export type TypographyToken = keyof typeof typography;

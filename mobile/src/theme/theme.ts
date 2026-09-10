import { colors } from "./colors";
import { radius, spacing } from "./spacing";
import { fontFamily, typography } from "./typography";

export const theme = { colors, spacing, radius, typography, fontFamily };

export type Theme = typeof theme;

import React from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, ViewStyle } from "react-native";

import { theme } from "../../theme/theme";

type Variant = "primary" | "secondary" | "urgent" | "ghost";

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
}

const VARIANT_STYLES: Record<Variant, { background: string; text: string }> = {
  primary: { background: theme.colors.primaryContainer, text: theme.colors.onPrimary },
  secondary: { background: theme.colors.primaryFixed, text: theme.colors.onPrimaryFixed },
  urgent: { background: theme.colors.tertiaryContainer, text: theme.colors.onTertiary },
  ghost: { background: "transparent", text: theme.colors.primary },
};

export function Button({ label, onPress, variant = "primary", disabled, loading, icon, style }: ButtonProps) {
  const { background, text } = VARIANT_STYLES[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: background, opacity: disabled ? 0.5 : pressed ? 0.85 : 1 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={text} />
      ) : (
        <>
          {icon}
          <Text style={[styles.label, { color: text }]}>{label}</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    borderRadius: theme.radius.full,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: theme.spacing.xs,
    paddingHorizontal: theme.spacing.lg,
  },
  label: {
    fontFamily: theme.fontFamily.semiBold,
    fontSize: theme.typography.labelLg.fontSize,
  },
});

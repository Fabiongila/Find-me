import React from "react";
import { StyleSheet, Text, TextInput, TextInputProps, View } from "react-native";

import { theme } from "../../theme/theme";

interface InputProps extends TextInputProps {
  label?: string;
  helperText?: string;
  errorText?: string;
}

export function Input({ label, helperText, errorText, style, ...rest }: InputProps) {
  return (
    <View style={styles.container}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        placeholderTextColor={theme.colors.outline}
        style={[styles.input, errorText ? styles.inputError : null, style]}
        {...rest}
      />
      {errorText ? <Text style={styles.errorText}>{errorText}</Text> : null}
      {!errorText && helperText ? <Text style={styles.helperText}>{helperText}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: theme.spacing["2xs"] },
  label: {
    fontFamily: theme.fontFamily.semiBold,
    fontSize: theme.typography.labelMd.fontSize,
    color: theme.colors.onSurface,
  },
  input: {
    minHeight: 52,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surfaceContainerLow,
    paddingHorizontal: theme.spacing.md,
    fontFamily: theme.fontFamily.regular,
    fontSize: theme.typography.bodyMd.fontSize,
    color: theme.colors.onSurface,
  },
  inputError: {
    borderWidth: 1.5,
    borderColor: theme.colors.error,
  },
  helperText: {
    fontFamily: theme.fontFamily.regular,
    fontSize: theme.typography.bodySm.fontSize,
    color: theme.colors.onSurfaceVariant,
  },
  errorText: {
    fontFamily: theme.fontFamily.regular,
    fontSize: theme.typography.bodySm.fontSize,
    color: theme.colors.error,
  },
});

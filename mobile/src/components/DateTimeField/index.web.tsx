import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { theme } from "../../theme/theme";

// @react-native-community/datetimepicker has no web implementation, so the web
// build uses the browser's native datetime input instead.
interface DateTimeFieldProps {
  label: string;
  value: Date;
  onChange: (date: Date) => void;
  maximumDate?: Date;
}

function toInputValue(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function DateTimeField({ label, value, onChange, maximumDate }: DateTimeFieldProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <input
        type="datetime-local"
        value={toInputValue(value)}
        max={maximumDate ? toInputValue(maximumDate) : undefined}
        onChange={(event) => {
          const next = new Date(event.target.value);
          if (!Number.isNaN(next.getTime())) onChange(next);
        }}
        style={{
          minHeight: 52,
          borderRadius: theme.radius.md,
          border: "none",
          backgroundColor: theme.colors.surfaceContainerLow,
          paddingLeft: theme.spacing.md,
          paddingRight: theme.spacing.md,
          fontFamily: theme.fontFamily.regular,
          fontSize: 16,
          color: theme.colors.onSurface,
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: theme.spacing["2xs"] },
  label: { fontFamily: theme.fontFamily.semiBold, fontSize: theme.typography.labelMd.fontSize, color: theme.colors.onSurface },
});

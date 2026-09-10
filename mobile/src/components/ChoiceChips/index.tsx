import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { theme } from "../../theme/theme";

interface Option<T extends string> {
  value: T;
  label: string;
}

interface ChoiceChipsProps<T extends string> {
  options: Option<T>[];
  value: T | T[];
  onChange: (value: T) => void;
  multiple?: boolean;
}

export function ChoiceChips<T extends string>({ options, value, onChange, multiple }: ChoiceChipsProps<T>) {
  const selectedValues = Array.isArray(value) ? value : [value];

  return (
    <View style={styles.row}>
      {options.map((option) => {
        const isSelected = selectedValues.includes(option.value);
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            style={[styles.chip, isSelected && styles.chipSelected]}
          >
            <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", flexWrap: "wrap", gap: theme.spacing.xs },
  chip: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surfaceContainerLow,
  },
  chipSelected: { backgroundColor: theme.colors.primaryContainer },
  chipText: { fontFamily: theme.fontFamily.semiBold, fontSize: theme.typography.labelMd.fontSize, color: theme.colors.onSurface },
  chipTextSelected: { color: theme.colors.onPrimary },
});

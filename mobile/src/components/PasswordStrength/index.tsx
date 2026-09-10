import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { theme } from "../../theme/theme";

function scorePassword(value: string): number {
  let score = 0;
  if (value.length >= 6) score++;
  if (value.length >= 8) score++;
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score++;
  if (/[0-9]/.test(value) || /[^A-Za-z0-9]/.test(value)) score++;
  return score;
}

const LEVELS = [
  { minScore: 0, label: "Mínimo 8 dígitos", color: theme.colors.outline, activeBars: 0 },
  { minScore: 1, label: "Muito fraca", color: theme.colors.error, activeBars: 1 },
  { minScore: 2, label: "Razoável", color: theme.colors.primary, activeBars: 2 },
  { minScore: 3, label: "Boa proteção", color: theme.colors.secondary, activeBars: 3 },
  { minScore: 4, label: "Excelente e segura", color: theme.colors.secondary, activeBars: 4 },
];

export function PasswordStrength({ value }: { value: string }) {
  const score = value.length === 0 ? 0 : scorePassword(value);
  const level = LEVELS.filter((l) => score >= l.minScore).pop() ?? LEVELS[0];

  return (
    <View style={styles.container}>
      <View style={styles.barsRow}>
        {[0, 1, 2, 3].map((index) => (
          <View
            key={index}
            style={[styles.bar, { backgroundColor: index < level.activeBars ? level.color : theme.colors.surfaceContainerHigh }]}
          />
        ))}
      </View>
      <Text style={[styles.label, { color: level.color }]}>{level.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 4 },
  barsRow: { flexDirection: "row", gap: 4 },
  bar: { flex: 1, height: 5, borderRadius: 3 },
  label: { fontFamily: theme.fontFamily.medium, fontSize: theme.typography.labelSm.fontSize },
});

import { MaterialIcons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { theme } from "../../theme/theme";

interface EmptyStateProps {
  icon?: keyof typeof MaterialIcons.glyphMap;
  title: string;
  description?: string;
}

export function EmptyState({ icon = "search-off", title, description }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <MaterialIcons name={icon} size={40} color={theme.colors.outline} />
      <Text style={styles.title}>{title}</Text>
      {description ? <Text style={styles.description}>{description}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center", justifyContent: "center", padding: theme.spacing.xl, gap: theme.spacing.xs },
  title: {
    fontFamily: theme.fontFamily.semiBold,
    fontSize: theme.typography.headlineSm.fontSize,
    color: theme.colors.onSurface,
    textAlign: "center",
  },
  description: {
    fontFamily: theme.fontFamily.regular,
    fontSize: theme.typography.bodyMd.fontSize,
    color: theme.colors.onSurfaceVariant,
    textAlign: "center",
  },
});

import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { theme } from "../../theme/theme";
import { FoundStatus } from "../../types/found.types";
import { MissingStatus } from "../../types/missing.types";

type Status = MissingStatus | FoundStatus;

const STATUS_META: Record<Status, { label: string; background: string; text: string }> = {
  active: { label: "Procurando", background: "#fff7ed", text: theme.colors.tertiary },
  located: { label: "Localizado", background: theme.colors.secondaryContainer, text: theme.colors.onSecondaryContainer },
  closed: { label: "Encerrado", background: theme.colors.surfaceContainerHigh, text: theme.colors.onSurfaceVariant },
  rejected: { label: "Rejeitado", background: theme.colors.errorContainer, text: theme.colors.onErrorContainer },
  found_active: { label: "Pessoa acolhida", background: "#fff7ed", text: theme.colors.tertiary },
  identified: { label: "Identificado", background: theme.colors.primaryFixed, text: theme.colors.onPrimaryFixed },
  reunited: { label: "Reencontrado", background: theme.colors.secondaryContainer, text: theme.colors.onSecondaryContainer },
};

export function StatusBadge({ status }: { status: Status }) {
  const meta = STATUS_META[status];
  return (
    <View style={[styles.badge, { backgroundColor: meta.background }]}>
      <Text style={[styles.text, { color: meta.text }]}>{meta.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing["2xs"],
    borderRadius: theme.radius.full,
    alignSelf: "flex-start",
  },
  text: {
    fontFamily: theme.fontFamily.semiBold,
    fontSize: theme.typography.labelSm.fontSize,
  },
});

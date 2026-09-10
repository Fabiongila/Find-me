import { MaterialIcons } from "@expo/vector-icons";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { theme } from "../../theme/theme";
import { FoundPersonListItem } from "../../types/found.types";
import { MissingPersonListItem } from "../../types/missing.types";
import { timeAgo } from "../../utils/formatting";
import { PersonImage } from "../PersonImage";
import { StatusBadge } from "../StatusBadge";

interface PersonCardProps {
  caseType: "missing" | "found";
  person: MissingPersonListItem | FoundPersonListItem;
  onPress: () => void;
  onShare: () => void;
}

function isMissing(
  caseType: "missing" | "found",
  person: MissingPersonListItem | FoundPersonListItem
): person is MissingPersonListItem {
  return caseType === "missing";
}

export function PersonCard({ caseType, person, onPress, onShare }: PersonCardProps) {
  const name = isMissing(caseType, person) ? person.full_name : person.display_name;
  const ageLabel = isMissing(caseType, person) ? `${person.age} anos` : person.approximate_age ? `~${person.approximate_age} anos` : "";
  const place = [person.location.municipality, person.location.province].filter(Boolean).join(", ");
  const timestampLabel = isMissing(caseType, person)
    ? `Visto pela última vez ${timeAgo(person.disappeared_at)}`
    : `Encontrado(a) ${timeAgo(person.found_at)}`;

  return (
    <View style={styles.card}>
      <View>
        <PersonImage uri={person.primary_photo} />
        <View style={styles.topBadges}>
          <StatusBadge status={person.status} />
          <View style={styles.placePill}>
            <Text style={styles.placePillText}>{person.location.municipality || person.location.province}</Text>
          </View>
        </View>
      </View>
      <View style={styles.body}>
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{name}</Text>
            <Text style={styles.meta}>
              {ageLabel} {ageLabel && place ? "•" : ""} {place}
            </Text>
          </View>
          {person.share_count > 0 ? (
            <Text style={styles.shareCount}>{person.share_count} partilhas</Text>
          ) : null}
        </View>
        <Text style={styles.timestamp}>{timestampLabel}</Text>
        <View style={styles.actions}>
          <Pressable style={styles.shareButton} onPress={onShare}>
            <MaterialIcons name="share" size={18} color={theme.colors.primary} />
            <Text style={styles.shareButtonText}>Partilhar</Text>
          </Pressable>
          <Pressable style={styles.detailsButton} onPress={onPress}>
            <Text style={styles.detailsButtonText}>Ver detalhes</Text>
            <MaterialIcons name="arrow-forward" size={16} color={theme.colors.onPrimary} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: theme.radius.xl,
    backgroundColor: theme.colors.surfaceContainerLowest,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  topBadges: {
    position: "absolute",
    top: theme.spacing.sm,
    left: theme.spacing.sm,
    right: theme.spacing.sm,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  placePill: {
    backgroundColor: "rgba(0,0,0,0.45)",
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.radius.full,
  },
  placePillText: { color: "#fff", fontFamily: theme.fontFamily.semiBold, fontSize: theme.typography.labelSm.fontSize },
  body: { padding: theme.spacing.md, gap: theme.spacing.xs },
  headerRow: { flexDirection: "row", alignItems: "flex-start" },
  name: { fontFamily: theme.fontFamily.bold, fontSize: theme.typography.headlineMd.fontSize, color: theme.colors.onSurface },
  meta: { fontFamily: theme.fontFamily.medium, fontSize: theme.typography.bodyMd.fontSize, color: theme.colors.onSurfaceVariant },
  shareCount: { fontFamily: theme.fontFamily.semiBold, fontSize: theme.typography.labelSm.fontSize, color: theme.colors.secondary },
  timestamp: { fontFamily: theme.fontFamily.regular, fontSize: theme.typography.bodySm.fontSize, color: theme.colors.onSurfaceVariant },
  actions: { flexDirection: "row", gap: theme.spacing.xs, marginTop: theme.spacing["2xs"] },
  shareButton: {
    flex: 1,
    flexDirection: "row",
    gap: theme.spacing["2xs"],
    alignItems: "center",
    justifyContent: "center",
    minHeight: 44,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surfaceContainer,
  },
  shareButtonText: { fontFamily: theme.fontFamily.semiBold, color: theme.colors.primary },
  detailsButton: {
    flexDirection: "row",
    gap: theme.spacing["2xs"],
    alignItems: "center",
    justifyContent: "center",
    minHeight: 44,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.primary,
  },
  detailsButtonText: { fontFamily: theme.fontFamily.semiBold, color: theme.colors.onPrimary },
});

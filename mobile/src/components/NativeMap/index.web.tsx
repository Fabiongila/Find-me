import { MaterialIcons } from "@expo/vector-icons";
import React from "react";
import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from "react-native";

import { theme } from "../../theme/theme";

// react-native-maps has no web implementation, so the web build renders a
// placeholder instead of crashing on load.
export type { Region } from "react-native-maps";

interface MapViewProps {
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
  [key: string]: unknown;
}

export function MapView({ style, children }: MapViewProps) {
  return (
    <View style={[style, styles.container]}>
      <MaterialIcons name="map" size={32} color={theme.colors.onSurfaceVariant} />
      <Text style={styles.message}>O mapa está disponível apenas na app móvel.</Text>
      <View style={styles.markers}>{children}</View>
    </View>
  );
}

interface MarkerProps {
  title?: string;
  onPress?: () => void;
  [key: string]: unknown;
}

export function Marker({ title, onPress }: MarkerProps) {
  if (!title) return null;
  return (
    <Pressable style={styles.marker} onPress={onPress}>
      <MaterialIcons name="place" size={16} color={theme.colors.primary} />
      <Text style={styles.markerText}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    gap: theme.spacing.xs,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.surfaceContainerLow,
  },
  message: { fontFamily: theme.fontFamily.regular, color: theme.colors.onSurfaceVariant, textAlign: "center" },
  markers: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: theme.spacing.xs },
  marker: { flexDirection: "row", alignItems: "center", gap: theme.spacing["2xs"] },
  markerText: { fontFamily: theme.fontFamily.semiBold, color: theme.colors.primary },
});

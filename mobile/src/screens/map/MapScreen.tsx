import { CompositeScreenProps } from "@react-navigation/native";
import { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Map, MapPin } from "../../components/Map";
import { useFoundPersons } from "../../hooks/useFoundPersons";
import { useMissingPersons } from "../../hooks/useMissingPersons";
import { MainStackParamList, TabParamList } from "../../navigation/types";
import { theme } from "../../theme/theme";

type Props = CompositeScreenProps<BottomTabScreenProps<TabParamList, "MapTab">, NativeStackScreenProps<MainStackParamList>>;

export function MapScreen({ navigation }: Props) {
  const missing = useMissingPersons({ status: "active" });
  const found = useFoundPersons({ status: "found_active" });

  const pins: MapPin[] = [
    ...missing.items
      .filter((person) => person.location.latitude && person.location.longitude)
      .map((person) => ({
        id: `missing-${person.id}`,
        latitude: person.location.latitude as number,
        longitude: person.location.longitude as number,
        title: person.full_name,
        pinColor: theme.colors.tertiary,
        onPress: () => navigation.navigate("MissingDetails", { id: person.id }),
      })),
    ...found.items
      .filter((person) => person.location.latitude && person.location.longitude)
      .map((person) => ({
        id: `found-${person.id}`,
        latitude: person.location.latitude as number,
        longitude: person.location.longitude as number,
        title: person.display_name,
        pinColor: theme.colors.secondary,
        onPress: () => navigation.navigate("FoundDetails", { id: person.id }),
      })),
  ];

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.title}>Mapa Comunitário</Text>
        <Text style={styles.subtitle}>{pins.length} ocorrências ativas em Angola</Text>
      </View>
      <Map pins={pins} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.colors.surface },
  header: { padding: theme.spacing.md, gap: theme.spacing["2xs"] },
  title: { fontFamily: theme.fontFamily.bold, fontSize: theme.typography.headlineLg.fontSize, color: theme.colors.onSurface },
  subtitle: { fontFamily: theme.fontFamily.regular, color: theme.colors.onSurfaceVariant },
});

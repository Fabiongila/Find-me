import { MaterialIcons } from "@expo/vector-icons";
import { CompositeScreenProps } from "@react-navigation/native";
import { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { MainStackParamList, TabParamList } from "../../navigation/types";
import { theme } from "../../theme/theme";

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, "RegisterChoice">,
  NativeStackScreenProps<MainStackParamList>
>;

export function RegisterChoiceScreen({ navigation }: Props) {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.title}>O que quer registar?</Text>
        <Text style={styles.subtitle}>Escolha a opção que corresponde à sua situação.</Text>

        <Pressable style={[styles.card, styles.cardUrgent]} onPress={() => navigation.navigate("CreateMissing")}>
          <MaterialIcons name="add-alert" size={30} color={theme.colors.onTertiary} />
          <Text style={[styles.cardTitle, { color: theme.colors.onTertiary }]}>Pessoa desaparecida</Text>
          <Text style={[styles.cardSubtitle, { color: theme.colors.onTertiaryContainer }]}>
            Alguém que a sua família ou comunidade procura.
          </Text>
        </Pressable>

        <Pressable style={styles.card} onPress={() => navigation.navigate("CreateFound")}>
          <MaterialIcons name="volunteer-activism" size={30} color={theme.colors.primary} />
          <Text style={styles.cardTitle}>Pessoa encontrada</Text>
          <Text style={styles.cardSubtitle}>Alguém que encontrou ou está a acolher.</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.colors.surface },
  container: { flex: 1, padding: theme.spacing.lg, gap: theme.spacing.md, justifyContent: "center" },
  title: { fontFamily: theme.fontFamily.bold, fontSize: theme.typography.headlineLg.fontSize, color: theme.colors.onSurface },
  subtitle: { fontFamily: theme.fontFamily.regular, color: theme.colors.onSurfaceVariant, marginBottom: theme.spacing.sm },
  card: { backgroundColor: theme.colors.surfaceContainerLowest, borderRadius: theme.radius.xl, padding: theme.spacing.lg, gap: theme.spacing["2xs"] },
  cardUrgent: { backgroundColor: theme.colors.tertiaryContainer },
  cardTitle: { fontFamily: theme.fontFamily.bold, fontSize: theme.typography.headlineMd.fontSize, color: theme.colors.onSurface },
  cardSubtitle: { fontFamily: theme.fontFamily.regular, color: theme.colors.onSurfaceVariant },
});

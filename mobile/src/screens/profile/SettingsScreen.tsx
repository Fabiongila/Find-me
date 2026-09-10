import { MaterialIcons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAuth } from "../../hooks/useAuth";
import { MainStackParamList } from "../../navigation/types";
import { theme } from "../../theme/theme";

type Props = NativeStackScreenProps<MainStackParamList, "Settings">;

export function SettingsScreen({}: Props) {
  const { user } = useAuth();

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Segurança, Ética & Definições</Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>A sua conta</Text>
          <Text style={styles.sectionBody}>{user?.email}</Text>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <MaterialIcons name="shield" size={20} color={theme.colors.secondary} />
            <Text style={styles.sectionTitle}>Privacidade dos dados</Text>
          </View>
          <Text style={styles.sectionBody}>
            Nunca partilhamos publicamente o seu contacto — as respostas a pistas acontecem sempre pelo chat interno.
            A localização exata de casos envolvendo menores nunca é exposta publicamente.
          </Text>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <MaterialIcons name="gavel" size={20} color={theme.colors.secondary} />
            <Text style={styles.sectionTitle}>Uso responsável</Text>
          </View>
          <Text style={styles.sectionBody}>
            Registar uma ocorrência falsa ou fraudulenta pode levar ao bloqueio da sua conta. Use a denúncia sempre
            que encontrar conteúdo suspeito.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.colors.surface },
  container: { padding: theme.spacing.md, gap: theme.spacing.md },
  title: { fontFamily: theme.fontFamily.bold, fontSize: theme.typography.headlineLg.fontSize, color: theme.colors.onSurface },
  section: { backgroundColor: theme.colors.surfaceContainerLow, borderRadius: theme.radius.lg, padding: theme.spacing.md, gap: theme.spacing["2xs"] },
  sectionHeaderRow: { flexDirection: "row", alignItems: "center", gap: theme.spacing["2xs"] },
  sectionTitle: { fontFamily: theme.fontFamily.semiBold, fontSize: theme.typography.headlineSm.fontSize, color: theme.colors.onSurface },
  sectionBody: { fontFamily: theme.fontFamily.regular, color: theme.colors.onSurfaceVariant, lineHeight: 20 },
});

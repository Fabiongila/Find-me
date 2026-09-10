import { MaterialIcons } from "@expo/vector-icons";
import { CompositeScreenProps } from "@react-navigation/native";
import { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { engagementApi, FollowedCase } from "../../api/engagement.api";
import { useMissingPersons } from "../../hooks/useMissingPersons";
import { useFoundPersons } from "../../hooks/useFoundPersons";
import { useAuth } from "../../hooks/useAuth";
import { EmptyState } from "../../components/EmptyState";
import { StatusBadge } from "../../components/StatusBadge";
import { MainStackParamList, TabParamList } from "../../navigation/types";
import { theme } from "../../theme/theme";

type Props = CompositeScreenProps<BottomTabScreenProps<TabParamList, "Profile">, NativeStackScreenProps<MainStackParamList>>;

export function ProfileScreen({ navigation }: Props) {
  const { user, logout } = useAuth();
  const myMissing = useMissingPersons({});
  const myFound = useFoundPersons({});
  const [followed, setFollowed] = useState<FollowedCase[]>([]);

  useEffect(() => {
    engagementApi.myFollows().then((response) => setFollowed(response.data));
  }, []);

  const myCases = [
    ...myMissing.items.filter((item) => item.created_by === user?.id).map((item) => ({ caseType: "missing" as const, item })),
    ...myFound.items.filter((item) => item.created_by === user?.id).map((item) => ({ caseType: "found" as const, item })),
  ];

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.headerCard}>
          <View style={styles.avatar}>
            <MaterialIcons name="person" size={28} color={theme.colors.onPrimary} />
          </View>
          <View>
            <Text style={styles.name}>{user?.first_name || user?.email}</Text>
            <Text style={styles.email}>{user?.email}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Os Meus Casos Publicados</Text>
        {myCases.length === 0 ? (
          <EmptyState icon="folder-open" title="Ainda sem casos" description="Os casos que registar aparecem aqui." />
        ) : (
          myCases.map(({ caseType, item }) => (
            <Pressable
              key={`${caseType}-${item.id}`}
              style={styles.caseRow}
              onPress={() =>
                caseType === "missing"
                  ? navigation.navigate("MissingDetails", { id: item.id })
                  : navigation.navigate("FoundDetails", { id: item.id })
              }
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.caseName}>{"full_name" in item ? item.full_name : item.display_name}</Text>
              </View>
              <StatusBadge status={item.status} />
            </Pressable>
          ))
        )}

        <Text style={styles.sectionTitle}>Casos que Acompanho</Text>
        {followed.length === 0 ? (
          <EmptyState icon="favorite-border" title="Nenhum caso seguido" description="Siga um caso para receber atualizações." />
        ) : (
          followed.map((followedCase) => (
            <Pressable
              key={`${followedCase.case_type}-${followedCase.case.id}`}
              style={styles.caseRow}
              onPress={() =>
                followedCase.case_type === "missing"
                  ? navigation.navigate("MissingDetails", { id: followedCase.case.id })
                  : navigation.navigate("FoundDetails", { id: followedCase.case.id })
              }
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.caseName}>
                  {"full_name" in followedCase.case ? followedCase.case.full_name : followedCase.case.display_name}
                </Text>
              </View>
              <StatusBadge status={followedCase.case.status} />
            </Pressable>
          ))
        )}

        <Pressable style={styles.settingsRow} onPress={() => navigation.navigate("Settings")}>
          <MaterialIcons name="shield" size={20} color={theme.colors.primary} />
          <Text style={styles.settingsText}>Segurança, Ética & Definições</Text>
          <MaterialIcons name="chevron-right" size={20} color={theme.colors.onSurfaceVariant} />
        </Pressable>

        {user?.is_staff ? (
          <Pressable style={styles.settingsRow} onPress={() => navigation.navigate("AdminPanel")}>
            <MaterialIcons name="admin-panel-settings" size={20} color={theme.colors.primary} />
            <Text style={styles.settingsText}>Painel de Administração</Text>
            <MaterialIcons name="chevron-right" size={20} color={theme.colors.onSurfaceVariant} />
          </Pressable>
        ) : null}

        <Pressable style={styles.logoutButton} onPress={logout}>
          <Text style={styles.logoutText}>Terminar sessão</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.colors.surface },
  container: { padding: theme.spacing.md, gap: theme.spacing.sm },
  headerCard: { flexDirection: "row", alignItems: "center", gap: theme.spacing.sm, marginBottom: theme.spacing.sm },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: theme.colors.primary, alignItems: "center", justifyContent: "center" },
  name: { fontFamily: theme.fontFamily.bold, fontSize: theme.typography.headlineSm.fontSize, color: theme.colors.onSurface },
  email: { fontFamily: theme.fontFamily.regular, color: theme.colors.onSurfaceVariant },
  sectionTitle: { fontFamily: theme.fontFamily.bold, fontSize: theme.typography.headlineSm.fontSize, color: theme.colors.onSurface, marginTop: theme.spacing.md },
  caseRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.surfaceContainerLowest,
    borderRadius: theme.radius.md,
    padding: theme.spacing.sm,
  },
  caseName: { fontFamily: theme.fontFamily.semiBold, color: theme.colors.onSurface },
  settingsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.surfaceContainerLow,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    marginTop: theme.spacing.lg,
  },
  settingsText: { flex: 1, fontFamily: theme.fontFamily.semiBold, color: theme.colors.onSurface },
  logoutButton: { alignItems: "center", padding: theme.spacing.md },
  logoutText: { fontFamily: theme.fontFamily.semiBold, color: theme.colors.error },
});

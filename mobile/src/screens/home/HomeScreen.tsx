import { MaterialIcons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { CompositeScreenProps } from "@react-navigation/native";
import { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import React from "react";
import { FlatList, Linking, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { engagementApi } from "../../api/engagement.api";
import { PersonCard } from "../../components/PersonCard";
import { Loading } from "../../components/Loading";
import { useAppStore } from "../../store/app.store";
import { useMissingPersons } from "../../hooks/useMissingPersons";
import { useFoundPersons } from "../../hooks/useFoundPersons";
import { MainStackParamList, TabParamList } from "../../navigation/types";
import { theme } from "../../theme/theme";
import { FoundPersonListItem } from "../../types/found.types";
import { MissingPersonListItem } from "../../types/missing.types";

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, "Home">,
  NativeStackScreenProps<MainStackParamList>
>;

type FeedItem =
  | { caseType: "missing"; id: number; person: MissingPersonListItem }
  | { caseType: "found"; id: number; person: FoundPersonListItem };

export function HomeScreen({ navigation }: Props) {
  const missing = useMissingPersons({ status: "active" });
  const found = useFoundPersons({ status: "found_active" });
  const unreadNotifications = useAppStore((state) => state.unreadNotifications);

  const feed: FeedItem[] = [
    ...missing.items.map((person) => ({ caseType: "missing" as const, id: person.id, person })),
    ...found.items.map((person) => ({ caseType: "found" as const, id: person.id, person })),
  ].sort((a, b) => new Date(b.person.created_at).getTime() - new Date(a.person.created_at).getTime());

  async function handleShare(caseType: "missing" | "found", id: number) {
    await engagementApi.share(caseType, id);
    if (caseType === "missing") missing.refetch();
    else found.refetch();
  }

  if (missing.loading && found.loading) return <Loading />;

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.header}>
        <View>
          <Text style={styles.brand}>Find-Me</Text>
          <Text style={styles.headerSubtitle}>Início</Text>
        </View>
        <Pressable style={styles.bellButton} onPress={() => navigation.navigate("Notifications")}>
          <MaterialIcons name="notifications" size={22} color={theme.colors.onSurfaceVariant} />
          {unreadNotifications > 0 ? <View style={styles.bellDot} /> : null}
        </Pressable>
      </View>

      <FlatList
        data={feed}
        keyExtractor={(item) => `${item.caseType}-${item.id}`}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={false} onRefresh={() => { missing.refetch(); found.refetch(); }} />}
        ListHeaderComponent={
          <>
            <View style={styles.banner}>
              <Text style={styles.bannerLabel}>Comunidade & Esperança</Text>
              <Text style={styles.bannerTitle}>Ajude a encontrar quem está desaparecido</Text>
              <Text style={styles.bannerSubtitle}>
                A sua partilha de coração aberto e olhar atento pode trazer alguém de volta para o aconchego de casa.
              </Text>
            </View>

            <View style={styles.quickActions}>
              <Pressable style={styles.quickActionCard} onPress={() => navigation.navigate("Search")}>
                <MaterialIcons name="person-search" size={26} color={theme.colors.primary} />
                <Text style={styles.quickActionTitle}>Procurar</Text>
                <Text style={styles.quickActionSubtitle}>Por província ou nome</Text>
              </Pressable>
              <Pressable
                style={[styles.quickActionCard, styles.quickActionPrimary]}
                onPress={() => navigation.navigate("CreateMissing")}
              >
                <MaterialIcons name="add-alert" size={26} color={theme.colors.onPrimary} />
                <Text style={[styles.quickActionTitle, { color: theme.colors.onPrimary }]}>Registar</Text>
                <Text style={[styles.quickActionSubtitle, { color: theme.colors.onPrimaryContainer }]}>
                  Pedir ajuda urgente
                </Text>
              </Pressable>
            </View>

            <Text style={styles.sectionTitle}>Casos em Aberto</Text>
          </>
        }
        renderItem={({ item }) => (
          <View style={styles.cardWrapper}>
            <PersonCard
              caseType={item.caseType}
              person={item.person}
              onPress={() =>
                item.caseType === "missing"
                  ? navigation.navigate("MissingDetails", { id: item.id })
                  : navigation.navigate("FoundDetails", { id: item.id })
              }
              onShare={() => handleShare(item.caseType, item.id)}
            />
          </View>
        )}
        ListFooterComponent={
          <Pressable style={styles.hotline} onPress={() => Linking.openURL("tel:111")}>
            <MaterialIcons name="phone-in-talk" size={22} color={theme.colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={styles.hotlineTitle}>Linha Gratuita Nacional</Text>
              <Text style={styles.hotlineSubtitle}>Disponível 24h • Ligar 111</Text>
            </View>
          </Pressable>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.colors.surface },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  brand: { fontFamily: theme.fontFamily.bold, fontSize: theme.typography.headlineSm.fontSize, color: theme.colors.primary },
  headerSubtitle: { fontFamily: theme.fontFamily.medium, fontSize: theme.typography.labelSm.fontSize, color: theme.colors.onSurfaceVariant },
  bellButton: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  bellDot: { position: "absolute", top: 10, right: 10, width: 8, height: 8, borderRadius: 4, backgroundColor: theme.colors.tertiary },
  listContent: { padding: theme.spacing.md, gap: theme.spacing.md },
  banner: { backgroundColor: theme.colors.surfaceContainerLow, borderRadius: theme.radius.xl, padding: theme.spacing.lg, gap: theme.spacing.xs },
  bannerLabel: { fontFamily: theme.fontFamily.semiBold, fontSize: theme.typography.labelMd.fontSize, color: theme.colors.secondary, textTransform: "uppercase" },
  bannerTitle: { fontFamily: theme.fontFamily.bold, fontSize: theme.typography.headlineLg.fontSize, color: theme.colors.onSurface },
  bannerSubtitle: { fontFamily: theme.fontFamily.regular, fontSize: theme.typography.bodyMd.fontSize, color: theme.colors.onSurfaceVariant },
  quickActions: { flexDirection: "row", gap: theme.spacing.sm, marginTop: theme.spacing.sm },
  quickActionCard: { flex: 1, backgroundColor: theme.colors.surfaceContainerLowest, borderRadius: theme.radius.xl, padding: theme.spacing.md, gap: theme.spacing["2xs"] },
  quickActionPrimary: { backgroundColor: theme.colors.primaryContainer },
  quickActionTitle: { fontFamily: theme.fontFamily.semiBold, fontSize: theme.typography.headlineSm.fontSize, color: theme.colors.onSurface },
  quickActionSubtitle: { fontFamily: theme.fontFamily.medium, fontSize: theme.typography.labelSm.fontSize, color: theme.colors.onSurfaceVariant },
  sectionTitle: { fontFamily: theme.fontFamily.bold, fontSize: theme.typography.headlineSm.fontSize, color: theme.colors.onSurface, marginTop: theme.spacing.sm },
  cardWrapper: { marginBottom: theme.spacing.sm },
  hotline: { flexDirection: "row", alignItems: "center", gap: theme.spacing.sm, backgroundColor: theme.colors.surfaceContainerLow, borderRadius: theme.radius.xl, padding: theme.spacing.md, marginTop: theme.spacing.sm },
  hotlineTitle: { fontFamily: theme.fontFamily.bold, color: theme.colors.onSurface },
  hotlineSubtitle: { fontFamily: theme.fontFamily.regular, fontSize: theme.typography.bodySm.fontSize, color: theme.colors.onSurfaceVariant },
});

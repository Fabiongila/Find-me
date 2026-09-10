import { CompositeScreenProps } from "@react-navigation/native";
import { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useCallback, useEffect, useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { SearchResultItem, searchApi } from "../../api/search.api";
import { engagementApi } from "../../api/engagement.api";
import { EmptyState } from "../../components/EmptyState";
import { Loading } from "../../components/Loading";
import { PersonCard } from "../../components/PersonCard";
import { SearchBar } from "../../components/SearchBar";
import { MainStackParamList, TabParamList } from "../../navigation/types";
import { theme } from "../../theme/theme";

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, "Search">,
  NativeStackScreenProps<MainStackParamList>
>;

const FILTERS: { label: string; type: "all" | "missing" | "found" }[] = [
  { label: "Todos", type: "all" },
  { label: "Desaparecidos", type: "missing" },
  { label: "Encontrados", type: "found" },
];

export function SearchScreen({ navigation }: Props) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState<"all" | "missing" | "found">("all");
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [loading, setLoading] = useState(false);

  const runSearch = useCallback(async () => {
    setLoading(true);
    try {
      const response = await searchApi.search({ q: query, type });
      setResults(response.results);
    } finally {
      setLoading(false);
    }
  }, [query, type]);

  useEffect(() => {
    const timeout = setTimeout(runSearch, 350);
    return () => clearTimeout(timeout);
  }, [runSearch]);

  async function handleShare(item: SearchResultItem) {
    await engagementApi.share(item.case_type, item.case.id);
    runSearch();
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.title}>Procurar</Text>
        <SearchBar value={query} onChangeText={setQuery} />
        <View style={styles.filterRow}>
          {FILTERS.map((filter) => (
            <Text
              key={filter.type}
              onPress={() => setType(filter.type)}
              style={[styles.filterChip, type === filter.type && styles.filterChipActive]}
            >
              {filter.label}
            </Text>
          ))}
        </View>
      </View>

      {loading ? (
        <Loading />
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => `${item.case_type}-${item.case.id}`}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <EmptyState title="Sem resultados" description="Tente outro nome, província ou bairro." />
          }
          renderItem={({ item }) => (
            <View style={styles.cardWrapper}>
              <PersonCard
                caseType={item.case_type}
                person={item.case}
                onPress={() =>
                  item.case_type === "missing"
                    ? navigation.navigate("MissingDetails", { id: item.case.id })
                    : navigation.navigate("FoundDetails", { id: item.case.id })
                }
                onShare={() => handleShare(item)}
              />
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.colors.surface },
  header: { padding: theme.spacing.md, gap: theme.spacing.sm },
  title: { fontFamily: theme.fontFamily.bold, fontSize: theme.typography.headlineLg.fontSize, color: theme.colors.onSurface },
  filterRow: { flexDirection: "row", gap: theme.spacing.xs },
  filterChip: {
    fontFamily: theme.fontFamily.semiBold,
    fontSize: theme.typography.labelMd.fontSize,
    color: theme.colors.onSurface,
    backgroundColor: theme.colors.surfaceContainer,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing["2xs"],
    borderRadius: theme.radius.full,
    overflow: "hidden",
  },
  filterChipActive: { backgroundColor: theme.colors.primaryContainer, color: theme.colors.onPrimary },
  listContent: { padding: theme.spacing.md, gap: theme.spacing.sm },
  cardWrapper: { marginBottom: theme.spacing.sm },
});

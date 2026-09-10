import { MaterialIcons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { foundApi } from "../../api/found.api";
import { Button } from "../../components/Button";
import { Loading } from "../../components/Loading";
import { PersonImage } from "../../components/PersonImage";
import { MainStackParamList } from "../../navigation/types";
import { theme } from "../../theme/theme";
import { CandidateMatch } from "../../types/found.types";

type Props = NativeStackScreenProps<MainStackParamList, "PossibleMatches">;

export function PossibleMatchesScreen({ route, navigation }: Props) {
  const { foundPersonId } = route.params;
  const [candidates, setCandidates] = useState<CandidateMatch[] | null>(null);

  useEffect(() => {
    foundApi.candidates(foundPersonId).then((response) => setCandidates(response.data));
  }, [foundPersonId]);

  if (candidates === null) return <Loading />;

  if (candidates.length === 0) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.emptyContainer}>
          <MaterialIcons name="check-circle" size={48} color={theme.colors.secondary} />
          <Text style={styles.emptyTitle}>Caso publicado com sucesso</Text>
          <Text style={styles.emptySubtitle}>
            Não encontrámos, por agora, nenhum caso de desaparecimento com características semelhantes. O registo
            fica visível para toda a comunidade continuar a procurar por uma correspondência.
          </Text>
          <Button label="Ver registo publicado" onPress={() => navigation.replace("FoundDetails", { id: foundPersonId })} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Possível Correspondência</Text>
        <Text style={styles.subtitle}>
          O Find-Me não declara identidades automaticamente. Compare os dados com atenção — a confirmação é sempre
          humana.
        </Text>

        {candidates.map(({ missing_person: missingPerson, match_signals: matchSignals }) => (
          <Pressable
            key={missingPerson.id}
            style={styles.card}
            onPress={() => navigation.navigate("CandidateCompare", { foundPersonId, missingPersonId: missingPerson.id })}
          >
            <PersonImage uri={missingPerson.primary_photo} style={styles.cardImage} />
            <View style={styles.cardBody}>
              <Text style={styles.cardName}>{missingPerson.full_name}</Text>
              <Text style={styles.cardMeta}>{missingPerson.age} anos • {missingPerson.location.municipality}</Text>
              <View style={styles.signalsRow}>
                <Text style={styles.signal}>{matchSignals.distance_km} km de distância</Text>
                <Text style={styles.signal}>{matchSignals.days_between} dias de intervalo</Text>
              </View>
            </View>
            <MaterialIcons name="chevron-right" size={22} color={theme.colors.onSurfaceVariant} />
          </Pressable>
        ))}

        <Button
          label="Nenhum destes — ver registo publicado"
          variant="ghost"
          onPress={() => navigation.replace("FoundDetails", { id: foundPersonId })}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.colors.surface },
  container: { padding: theme.spacing.md, gap: theme.spacing.sm },
  title: { fontFamily: theme.fontFamily.bold, fontSize: theme.typography.headlineLg.fontSize, color: theme.colors.onSurface },
  subtitle: { fontFamily: theme.fontFamily.regular, color: theme.colors.onSurfaceVariant, marginBottom: theme.spacing.sm },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.surfaceContainerLowest,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.sm,
  },
  cardImage: { width: 64, height: 64, borderRadius: theme.radius.md, aspectRatio: undefined },
  cardBody: { flex: 1, gap: 2 },
  cardName: { fontFamily: theme.fontFamily.bold, color: theme.colors.onSurface },
  cardMeta: { fontFamily: theme.fontFamily.regular, fontSize: theme.typography.bodySm.fontSize, color: theme.colors.onSurfaceVariant },
  signalsRow: { flexDirection: "row", gap: theme.spacing.xs, marginTop: 2 },
  signal: { fontFamily: theme.fontFamily.semiBold, fontSize: theme.typography.labelSm.fontSize, color: theme.colors.secondary },
  emptyContainer: { flex: 1, alignItems: "center", justifyContent: "center", padding: theme.spacing.lg, gap: theme.spacing.sm },
  emptyTitle: { fontFamily: theme.fontFamily.bold, fontSize: theme.typography.headlineMd.fontSize, color: theme.colors.onSurface, textAlign: "center" },
  emptySubtitle: { fontFamily: theme.fontFamily.regular, color: theme.colors.onSurfaceVariant, textAlign: "center" },
});

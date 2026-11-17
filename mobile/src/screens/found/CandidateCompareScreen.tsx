import { MaterialIcons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { chatApi } from "../../api/chat.api";
import { foundApi } from "../../api/found.api";
import { missingApi } from "../../api/missing.api";
import { Button } from "../../components/Button";
import { Loading } from "../../components/Loading";
import { PersonImage } from "../../components/PersonImage";
import { MainStackParamList } from "../../navigation/types";
import { theme } from "../../theme/theme";
import { FoundPersonDetail } from "../../types/found.types";
import { MissingPersonDetail } from "../../types/missing.types";
import { showAlert } from "../../utils/alert";

type Props = NativeStackScreenProps<MainStackParamList, "CandidateCompare">;

export function CandidateCompareScreen({ route, navigation }: Props) {
  const { foundPersonId, missingPersonId } = route.params;
  const [missingPerson, setMissingPerson] = useState<MissingPersonDetail | null>(null);
  const [foundPerson, setFoundPerson] = useState<FoundPersonDetail | null>(null);
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    missingApi.retrieve(missingPersonId).then(setMissingPerson);
    foundApi.retrieve(foundPersonId).then(setFoundPerson);
  }, [foundPersonId, missingPersonId]);

  if (!missingPerson || !foundPerson) return <Loading />;

  async function handleAffirmMatch() {
    setStarting(true);
    try {
      const response = await chatApi.startConversation("missing", missingPersonId);
      navigation.navigate("Chat", { conversationId: response.data.id, title: missingPerson!.full_name });
    } catch {
      showAlert("Não foi possível iniciar a conversa", "Tente novamente dentro de instantes.");
    } finally {
      setStarting(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.noticeBanner}>
          <MaterialIcons name="diversity-1" size={22} color={theme.colors.onTertiaryFixedVariant} />
          <Text style={styles.noticeText}>
            O Find-Me não declara automaticamente a identidade. A validação depende exclusivamente da confirmação
            humana com base nas evidências.
          </Text>
        </View>

        <View style={styles.compareRow}>
          <CandidateColumn label="CASO A: PROCURADO" name={missingPerson.full_name} ageLabel={`${missingPerson.age} anos`} photo={missingPerson.primary_photo} details={[
            ["Último contacto", `${missingPerson.location.municipality}, ${missingPerson.location.province}`],
            ["Vestuário", missingPerson.clothing_description || "—"],
            ["Sinais", missingPerson.physical_description || "—"],
          ]} />
          <CandidateColumn label="CASO B: ACOLHIDO" name={foundPerson.display_name} ageLabel={foundPerson.approximate_age ? `~${foundPerson.approximate_age} anos` : ""} photo={foundPerson.primary_photo} details={[
            ["Localização atual", `${foundPerson.location.municipality}, ${foundPerson.location.province}`],
            ["Vestuário", foundPerson.clothing_description || "—"],
          ]} />
        </View>

        <Button
          label="É esta pessoa! Iniciar contacto seguro"
          onPress={handleAffirmMatch}
          loading={starting}
          icon={<MaterialIcons name="volunteer-activism" size={20} color={theme.colors.onPrimary} style={{ marginRight: 4 }} />}
        />
        <Button label="Não é a mesma pessoa" variant="ghost" onPress={() => navigation.goBack()} />
      </ScrollView>
    </SafeAreaView>
  );
}

function CandidateColumn({
  label,
  name,
  ageLabel,
  photo,
  details,
}: {
  label: string;
  name: string;
  ageLabel: string;
  photo: string | null;
  details: [string, string][];
}) {
  return (
    <View style={styles.column}>
      <Text style={styles.columnLabel}>{label}</Text>
      <PersonImage uri={photo} style={styles.columnImage} />
      <Text style={styles.columnName}>{name}</Text>
      {ageLabel ? <Text style={styles.columnAge}>{ageLabel}</Text> : null}
      {details.map(([key, value]) => (
        <View key={key} style={styles.detailBox}>
          <Text style={styles.detailKey}>{key}</Text>
          <Text style={styles.detailValue}>{value}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.colors.surface },
  container: { padding: theme.spacing.md, gap: theme.spacing.md },
  noticeBanner: {
    flexDirection: "row",
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.tertiaryFixed,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.md,
  },
  noticeText: { flex: 1, fontFamily: theme.fontFamily.regular, fontSize: theme.typography.bodySm.fontSize, color: theme.colors.onTertiaryFixedVariant },
  compareRow: { flexDirection: "row", gap: theme.spacing.xs },
  column: { flex: 1, backgroundColor: theme.colors.surfaceContainerLowest, borderRadius: theme.radius.lg, padding: theme.spacing.xs, gap: theme.spacing["2xs"] },
  columnLabel: {
    fontFamily: theme.fontFamily.bold,
    fontSize: theme.typography.labelSm.fontSize,
    color: theme.colors.onSurface,
    textAlign: "center",
    backgroundColor: theme.colors.surfaceContainer,
    borderRadius: theme.radius.full,
    paddingVertical: 4,
  },
  columnImage: { borderRadius: theme.radius.md, aspectRatio: 1 },
  columnName: { fontFamily: theme.fontFamily.bold, color: theme.colors.onSurface },
  columnAge: { fontFamily: theme.fontFamily.regular, fontSize: theme.typography.bodySm.fontSize, color: theme.colors.onSurfaceVariant },
  detailBox: { backgroundColor: theme.colors.surfaceContainerLow, borderRadius: theme.radius.sm, padding: theme.spacing["2xs"] },
  detailKey: { fontFamily: theme.fontFamily.medium, fontSize: theme.typography.labelSm.fontSize, color: theme.colors.onSurfaceVariant },
  detailValue: { fontFamily: theme.fontFamily.regular, fontSize: theme.typography.bodySm.fontSize, color: theme.colors.onSurface },
});

import { MaterialIcons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useEffect, useState } from "react";
import { ScrollView, Share, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { chatApi } from "../../api/chat.api";
import { engagementApi } from "../../api/engagement.api";
import { missingApi } from "../../api/missing.api";
import { sightingsApi } from "../../api/sightings.api";
import { Button } from "../../components/Button";
import { Loading } from "../../components/Loading";
import { PersonImage } from "../../components/PersonImage";
import { StatusBadge } from "../../components/StatusBadge";
import { useAuth } from "../../hooks/useAuth";
import { MainStackParamList } from "../../navigation/types";
import { theme } from "../../theme/theme";
import { MissingPersonDetail } from "../../types/missing.types";
import { Sighting } from "../../types/sighting.types";
import { showAlert } from "../../utils/alert";
import { formatDateTime } from "../../utils/formatting";

type Props = NativeStackScreenProps<MainStackParamList, "MissingDetails">;

export function MissingDetailsScreen({ route, navigation }: Props) {
  const { id } = route.params;
  const { user } = useAuth();
  const [person, setPerson] = useState<MissingPersonDetail | null>(null);
  const [sightings, setSightings] = useState<Sighting[]>([]);
  const [following, setFollowing] = useState(false);

  async function load() {
    const [detail, sightingsResponse] = await Promise.all([
      missingApi.retrieve(id),
      sightingsApi.listForCase("missing_person", id),
    ]);
    setPerson(detail);
    setSightings(sightingsResponse.results);
  }

  useEffect(() => {
    load();
  }, [id]);

  if (!person) return <Loading />;

  const isOwner = user?.id === person.created_by;

  async function handleShare() {
    await engagementApi.share("missing", id);
    await Share.share({ message: `Ajude a encontrar ${person!.full_name}. Veja o caso no Find-Me.` });
    load();
  }

  async function handleFollow() {
    const response = await engagementApi.toggleFollow("missing", id);
    setFollowing(response.data.following);
  }

  async function handleStartConversation() {
    try {
      const response = await chatApi.startConversation("missing", id);
      navigation.navigate("Chat", { conversationId: response.data.id, title: person!.full_name });
    } catch {
      showAlert("Não é possível iniciar conversa", "Este pode ser o seu próprio caso.");
    }
  }

  function handleMarkLocated() {
    navigation.navigate("Celebration", { caseType: "missing", caseId: id });
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.container}>
        <PersonImage uri={person.primary_photo} style={styles.image} />

        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{person.full_name}</Text>
            <Text style={styles.meta}>{person.age} anos • {person.location.municipality}, {person.location.province}</Text>
          </View>
          <StatusBadge status={person.status} />
        </View>

        <Text style={styles.timestamp}>Desapareceu em {formatDateTime(person.disappeared_at)}</Text>

        {person.physical_description ? <InfoBlock label="Características" value={person.physical_description} /> : null}
        {person.clothing_description ? <InfoBlock label="Vestuário" value={person.clothing_description} /> : null}
        {person.additional_info ? <InfoBlock label="Informação adicional" value={person.additional_info} /> : null}

        <View style={styles.actionsRow}>
          <Button label="Partilhar" variant="secondary" onPress={handleShare} icon={<MaterialIcons name="share" size={18} color={theme.colors.onPrimaryFixed} />} />
          <Button label={following ? "A seguir" : "Seguir caso"} variant="ghost" onPress={handleFollow} />
        </View>

        {!isOwner ? (
          <>
            <Button label="Dar Pistas" onPress={() => navigation.navigate("CreateSighting", { caseType: "missing", caseId: id, caseName: person.full_name })} />
            <Button label="Iniciar conversa privada" variant="secondary" onPress={handleStartConversation} />
            <Button
              label="Denunciar"
              variant="ghost"
              onPress={() =>
                navigation.navigate("Report", {
                  targetType: "missing",
                  targetId: id,
                  caseLabel: person.full_name,
                  caseMeta: `${person.age} anos • ${person.location.municipality}, ${person.location.province}`,
                  casePhoto: person.primary_photo,
                })
              }
            />
          </>
        ) : person.status === "active" ? (
          <Button label="Marcar como localizado" onPress={handleMarkLocated} />
        ) : null}

        <Text style={styles.sectionTitle}>Pistas da comunidade ({sightings.length})</Text>
        {sightings.map((sighting) => (
          <View key={sighting.id} style={styles.sightingCard}>
            <Text style={styles.sightingDescription}>{sighting.description}</Text>
            <Text style={styles.sightingMeta}>
              {sighting.location_description} • {formatDateTime(sighting.seen_at)}
            </Text>
            <Text style={styles.sightingReporter}>Reportado por {sighting.reporter_name}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

function InfoBlock({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoBlock}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.colors.surface },
  container: { paddingBottom: theme.spacing["3xl"], gap: theme.spacing.sm },
  image: { aspectRatio: 4 / 3 },
  headerRow: { flexDirection: "row", alignItems: "flex-start", paddingHorizontal: theme.spacing.md, gap: theme.spacing.sm },
  name: { fontFamily: theme.fontFamily.bold, fontSize: theme.typography.headlineLg.fontSize, color: theme.colors.onSurface },
  meta: { fontFamily: theme.fontFamily.medium, color: theme.colors.onSurfaceVariant },
  timestamp: { fontFamily: theme.fontFamily.regular, fontSize: theme.typography.bodySm.fontSize, color: theme.colors.onSurfaceVariant, paddingHorizontal: theme.spacing.md },
  infoBlock: { marginHorizontal: theme.spacing.md, backgroundColor: theme.colors.surfaceContainerLow, borderRadius: theme.radius.md, padding: theme.spacing.sm },
  infoLabel: { fontFamily: theme.fontFamily.semiBold, fontSize: theme.typography.labelSm.fontSize, color: theme.colors.onSurfaceVariant },
  infoValue: { fontFamily: theme.fontFamily.regular, color: theme.colors.onSurface },
  actionsRow: { flexDirection: "row", gap: theme.spacing.sm, paddingHorizontal: theme.spacing.md },
  sectionTitle: { fontFamily: theme.fontFamily.bold, fontSize: theme.typography.headlineSm.fontSize, color: theme.colors.onSurface, paddingHorizontal: theme.spacing.md, marginTop: theme.spacing.sm },
  sightingCard: { marginHorizontal: theme.spacing.md, backgroundColor: theme.colors.surfaceContainerLowest, borderRadius: theme.radius.md, padding: theme.spacing.sm, gap: 2 },
  sightingDescription: { fontFamily: theme.fontFamily.regular, color: theme.colors.onSurface },
  sightingMeta: { fontFamily: theme.fontFamily.medium, fontSize: theme.typography.labelSm.fontSize, color: theme.colors.onSurfaceVariant },
  sightingReporter: { fontFamily: theme.fontFamily.regular, fontSize: theme.typography.labelSm.fontSize, color: theme.colors.outline },
});

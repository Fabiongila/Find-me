import { MaterialIcons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { sightingsApi } from "../../api/sightings.api";
import { Button } from "../../components/Button";
import { DateTimeField } from "../../components/DateTimeField";
import { Input } from "../../components/Input";
import { MainStackParamList } from "../../navigation/types";
import { theme } from "../../theme/theme";
import { showAlert } from "../../utils/alert";

type Props = NativeStackScreenProps<MainStackParamList, "CreateSighting">;

export function CreateSightingScreen({ route, navigation }: Props) {
  const { caseType, caseId, caseName } = route.params;
  const [description, setDescription] = useState("");
  const [locationDescription, setLocationDescription] = useState("");
  const [seenAt, setSeenAt] = useState(new Date());
  const [contactPhone, setContactPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isValid = description.trim().length > 0 && locationDescription.trim().length > 0;

  async function handleSubmit() {
    if (!isValid) return;
    setSubmitting(true);
    try {
      await sightingsApi.create({
        [caseType === "missing" ? "missing_person" : "found_person"]: caseId,
        description: description.trim(),
        location_description: locationDescription.trim(),
        seen_at: seenAt.toISOString(),
        contact_phone: contactPhone.trim() || undefined,
      });
      showAlert("Obrigado pelo seu olhar!", "A sua pista foi enviada à pessoa responsável pelo caso.", () =>
        navigation.goBack()
      );
    } catch {
      showAlert("Não foi possível enviar", "Tente novamente dentro de instantes.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <MaterialIcons name="visibility" size={32} color={theme.colors.primary} />
        <Text style={styles.title}>Registar Avistamento</Text>
        <Text style={styles.subtitle}>Mukuano! Obrigado pelo seu olhar sobre {caseName}.</Text>

        <Input
          label="O que observou com detalhe?"
          value={description}
          onChangeText={setDescription}
          multiline
          placeholder="Descreva com carinho: cor da roupa, calçado, direção para onde caminhava..."
        />
        <Input
          label="Ponto de referência local habitual"
          value={locationDescription}
          onChangeText={setLocationDescription}
          placeholder="Ex: Perto da padaria da Tia Maria"
        />
        <DateTimeField label="Quando viu?" value={seenAt} onChange={setSeenAt} maximumDate={new Date()} />
        <Input
          label="O seu contacto telefónico (opcional e confidencial)"
          value={contactPhone}
          onChangeText={setContactPhone}
          keyboardType="phone-pad"
          placeholder="9XX XXX XXX"
          helperText="Só é partilhado com a pessoa responsável pelo caso."
        />

        <Button label="Enviar pista" onPress={handleSubmit} disabled={!isValid} loading={submitting} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.colors.surface },
  container: { padding: theme.spacing.md, gap: theme.spacing.sm },
  title: { fontFamily: theme.fontFamily.bold, fontSize: theme.typography.headlineLg.fontSize, color: theme.colors.onSurface },
  subtitle: { fontFamily: theme.fontFamily.regular, color: theme.colors.onSurfaceVariant, marginBottom: theme.spacing.sm },
});

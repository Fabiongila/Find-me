import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { foundApi } from "../../api/found.api";
import { Button } from "../../components/Button";
import { ChoiceChips } from "../../components/ChoiceChips";
import { DateTimeField } from "../../components/DateTimeField";
import { Input } from "../../components/Input";
import { LocationPicker } from "../../components/LocationPicker";
import { PhotoUploader } from "../../components/PhotoUploader";
import { MainStackParamList } from "../../navigation/types";
import { theme } from "../../theme/theme";
import { AgeBracket, PhysicalState, ShelterStatus } from "../../types/found.types";
import { LocationValue } from "../../types/location.types";
import { showAlert } from "../../utils/alert";

type Props = NativeStackScreenProps<MainStackParamList, "CreateFound">;

const AGE_BRACKET_OPTIONS: { value: AgeBracket; label: string }[] = [
  { value: "child", label: "Criança menor" },
  { value: "teen", label: "Jovem / Adolescente" },
  { value: "adult", label: "Adulto" },
  { value: "elderly", label: "Idoso" },
];

const PHYSICAL_STATE_OPTIONS: { value: PhysicalState; label: string }[] = [
  { value: "healthy", label: "Parece fisicamente saudável" },
  { value: "disoriented", label: "Aparenta desorientação" },
  { value: "needs_medical_care", label: "Necessita cuidados médicos" },
  { value: "communicates_clearly", label: "Comunica com clareza" },
];

const SHELTER_OPTIONS: { value: ShelterStatus; label: string }[] = [
  { value: "with_finder", label: "Sob o meu cuidado temporário" },
  { value: "police_or_shelter", label: "Entregue a esquadra/centro" },
  { value: "hospital", label: "No hospital / posto de saúde" },
];

const EMPTY_LOCATION: LocationValue = {
  latitude: null,
  longitude: null,
  address: "",
  province: "",
  municipality: "",
  neighborhood: "",
  is_exact_public: true,
};

export function CreateFoundScreen({ navigation }: Props) {
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [statedName, setStatedName] = useState("");
  const [ageBracket, setAgeBracket] = useState<AgeBracket>("adult");
  const [foundAt, setFoundAt] = useState(new Date());
  const [clothingDescription, setClothingDescription] = useState("");
  const [physicalState, setPhysicalState] = useState<PhysicalState[]>([]);
  const [location, setLocation] = useState<LocationValue>(EMPTY_LOCATION);
  const [shelterStatus, setShelterStatus] = useState<ShelterStatus>("with_finder");
  const [commitmentConfirmed, setCommitmentConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  function togglePhysicalState(value: PhysicalState) {
    setPhysicalState((current) => (current.includes(value) ? current.filter((v) => v !== value) : [...current, value]));
  }

  const isValid =
    location.latitude !== null &&
    location.province.trim().length > 0 &&
    location.municipality.trim().length > 0 &&
    commitmentConfirmed;

  async function handleSubmit() {
    if (!isValid || location.latitude === null || location.longitude === null) return;
    setSubmitting(true);
    try {
      const person = await foundApi.create({
        stated_name: statedName.trim() || undefined,
        age_bracket: ageBracket,
        found_at: foundAt.toISOString(),
        clothing_description: clothingDescription.trim() || undefined,
        physical_state: physicalState,
        location: {
          latitude: location.latitude,
          longitude: location.longitude,
          address: location.address,
          province: location.province,
          municipality: location.municipality,
          neighborhood: location.neighborhood,
          is_exact_public: location.is_exact_public,
        },
        shelter_status: shelterStatus,
        commitment_confirmed: commitmentConfirmed,
      });
      if (photoUri) {
        await foundApi.uploadPhoto(person.id, photoUri, true);
      }
      navigation.replace("PossibleMatches", { foundPersonId: person.id });
    } catch {
      showAlert("Não foi possível publicar", "Verifique os dados e tente novamente.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Registar Pessoa Encontrada</Text>
        <Text style={styles.subtitle}>
          Ajude esta pessoa a reencontrar os seus entes queridos com dignidade, carinho e respeito mútuo.
        </Text>

        <Section title="Fotografia da pessoa acolhida" required>
          <PhotoUploader uri={photoUri} onChange={setPhotoUri} subtitle="Mostre o rosto nitidamente." />
        </Section>

        <Section title="Identificação preliminar">
          <Input
            label="A pessoa consegue dizer o próprio nome?"
            value={statedName}
            onChangeText={setStatedName}
            placeholder="Ex: Teteu, Avó Rosa, ou deixe em branco"
          />
          <Text style={styles.fieldLabel}>Faixa etária estimada</Text>
          <ChoiceChips options={AGE_BRACKET_OPTIONS} value={ageBracket} onChange={setAgeBracket} />
        </Section>

        <Section title="Quando foi encontrada?" required>
          <DateTimeField label="Data e hora" value={foundAt} onChange={setFoundAt} maximumDate={new Date()} />
        </Section>

        <Section title="Características e vestuário">
          <Input
            label="Roupa e objetos no momento"
            value={clothingDescription}
            onChangeText={setClothingDescription}
            multiline
            placeholder="Ex: T-shirt amarela, calções azuis, segurava um urso de peluche"
          />
          <Text style={styles.fieldLabel}>Estado físico ou de discernimento</Text>
          <ChoiceChips options={PHYSICAL_STATE_OPTIONS} value={physicalState} onChange={togglePhysicalState} multiple />
        </Section>

        <Section title="Onde a pessoa foi encontrada?" required>
          <LocationPicker value={location} onChange={setLocation} />
        </Section>

        <Section title="Onde a pessoa se encontra agora?" required>
          <ChoiceChips options={SHELTER_OPTIONS} value={shelterStatus} onChange={setShelterStatus} />
        </Section>

        <Section title="Compromisso solidário" required>
          <Button
            label={commitmentConfirmed ? "✓ Confirmado" : "Confirmar acolhimento humanitário e sem custos"}
            variant={commitmentConfirmed ? "secondary" : "ghost"}
            onPress={() => setCommitmentConfirmed((v) => !v)}
          />
        </Section>

        <Button label="Rever e publicar registo" onPress={handleSubmit} disabled={!isValid} loading={submitting} />
      </ScrollView>
    </SafeAreaView>
  );
}

function Section({ title, required, children }: { title: string; required?: boolean; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {required ? <Text style={styles.requiredTag}>Obrigatório</Text> : null}
      </View>
      <View style={styles.sectionBody}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.colors.surface },
  container: { padding: theme.spacing.md, gap: theme.spacing.lg, paddingBottom: theme.spacing["3xl"] },
  title: { fontFamily: theme.fontFamily.bold, fontSize: theme.typography.headlineLg.fontSize, color: theme.colors.onSurface },
  subtitle: { fontFamily: theme.fontFamily.regular, color: theme.colors.onSurfaceVariant },
  section: {
    backgroundColor: theme.colors.surfaceContainerLowest,
    borderRadius: theme.radius.xl,
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  sectionTitle: { fontFamily: theme.fontFamily.bold, fontSize: theme.typography.labelLg.fontSize, color: theme.colors.onSurface },
  requiredTag: { fontFamily: theme.fontFamily.semiBold, fontSize: theme.typography.labelSm.fontSize, color: theme.colors.tertiary },
  sectionBody: { gap: theme.spacing.sm },
  fieldLabel: { fontFamily: theme.fontFamily.semiBold, fontSize: theme.typography.labelMd.fontSize, color: theme.colors.onSurface },
});

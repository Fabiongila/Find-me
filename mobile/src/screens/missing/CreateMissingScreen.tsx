import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { missingApi } from "../../api/missing.api";
import { Button } from "../../components/Button";
import { ChoiceChips } from "../../components/ChoiceChips";
import { DateTimeField } from "../../components/DateTimeField";
import { Input } from "../../components/Input";
import { LocationPicker } from "../../components/LocationPicker";
import { PhotoUploader } from "../../components/PhotoUploader";
import { MainStackParamList } from "../../navigation/types";
import { theme } from "../../theme/theme";
import { LocationValue } from "../../types/location.types";
import { Sex } from "../../types/missing.types";
import { showAlert } from "../../utils/alert";

type Props = NativeStackScreenProps<MainStackParamList, "CreateMissing">;

const SEX_OPTIONS: { value: Sex; label: string }[] = [
  { value: "female", label: "Feminino" },
  { value: "male", label: "Masculino" },
  { value: "unspecified", label: "Não especificado" },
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

export function CreateMissingScreen({ navigation }: Props) {
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [fullName, setFullName] = useState("");
  const [age, setAge] = useState("");
  const [nickname, setNickname] = useState("");
  const [sex, setSex] = useState<Sex>("unspecified");
  const [disappearedAt, setDisappearedAt] = useState(new Date());
  const [physicalDescription, setPhysicalDescription] = useState("");
  const [clothingDescription, setClothingDescription] = useState("");
  const [additionalInfo, setAdditionalInfo] = useState("");
  const [location, setLocation] = useState<LocationValue>(EMPTY_LOCATION);
  const [submitting, setSubmitting] = useState(false);

  const isValid =
    fullName.trim().length > 0 &&
    Number(age) > 0 &&
    location.latitude !== null &&
    location.province.trim().length > 0 &&
    location.municipality.trim().length > 0;

  async function handleSubmit() {
    if (!isValid || location.latitude === null || location.longitude === null) return;
    setSubmitting(true);
    try {
      const person = await missingApi.create({
        full_name: fullName.trim(),
        age: Number(age),
        nickname: nickname.trim() || undefined,
        sex,
        disappeared_at: disappearedAt.toISOString(),
        physical_description: physicalDescription.trim() || undefined,
        clothing_description: clothingDescription.trim() || undefined,
        additional_info: additionalInfo.trim() || undefined,
        location: {
          latitude: location.latitude,
          longitude: location.longitude,
          address: location.address,
          province: location.province,
          municipality: location.municipality,
          neighborhood: location.neighborhood,
          is_exact_public: location.is_exact_public,
        },
      });
      if (photoUri) {
        await missingApi.uploadPhoto(person.id, photoUri, true);
      }
      navigation.replace("MissingDetails", { id: person.id });
    } catch {
      showAlert("Não foi possível publicar", "Verifique os dados e tente novamente.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Registar Desaparecimento</Text>
        <Text style={styles.subtitle}>
          A sua partilha pode trazer alguém de volta para casa. Preencha o máximo de informação possível.
        </Text>

        <Section title="Fotografia recente" required>
          <PhotoUploader uri={photoUri} onChange={setPhotoUri} subtitle="Ajuda a comunidade a reconhecer a pessoa." />
        </Section>

        <Section title="Identificação" required>
          <Input label="Nome completo" value={fullName} onChangeText={setFullName} placeholder="Ex: Mateus Ndala" />
          <Input label="Idade" value={age} onChangeText={setAge} keyboardType="number-pad" placeholder="Ex: 8" />
          <Input label="Apelido / como é chamado(a)" value={nickname} onChangeText={setNickname} placeholder="Ex: Tété" />
          <ChoiceChips options={SEX_OPTIONS} value={sex} onChange={setSex} />
        </Section>

        <Section title="Desaparecimento" required>
          <DateTimeField label="Data e hora aproximada" value={disappearedAt} onChange={setDisappearedAt} maximumDate={new Date()} />
        </Section>

        <Section title="Último local onde foi visto" required>
          <LocationPicker value={location} onChange={setLocation} />
        </Section>

        <Section title="Características e vestuário">
          <Input
            label="Características físicas"
            value={physicalDescription}
            onChangeText={setPhysicalDescription}
            placeholder="Ex: Cicatriz na sobrancelha direita"
            multiline
          />
          <Input
            label="Roupa utilizada"
            value={clothingDescription}
            onChangeText={setClothingDescription}
            placeholder="Ex: Camisola amarela, sapatilhas pretas"
            multiline
          />
          <Input
            label="Informações adicionais"
            value={additionalInfo}
            onChangeText={setAdditionalInfo}
            multiline
          />
        </Section>

        <Button label="Publicar caso" onPress={handleSubmit} disabled={!isValid} loading={submitting} />
        <Text style={styles.disclaimer}>
          Ao publicar, confirma que a informação é verdadeira. Casos falsos podem levar ao bloqueio da conta.
        </Text>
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
  disclaimer: { fontFamily: theme.fontFamily.regular, fontSize: theme.typography.bodySm.fontSize, color: theme.colors.onSurfaceVariant, textAlign: "center" },
});

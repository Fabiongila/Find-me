import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { missingApi } from "../../api/missing.api";
import { Button } from "../../components/Button";
import { Input } from "../../components/Input";
import { Loading } from "../../components/Loading";
import { MainStackParamList } from "../../navigation/types";
import { theme } from "../../theme/theme";
import { showAlert } from "../../utils/alert";

type Props = NativeStackScreenProps<MainStackParamList, "EditMissing">;

export function EditMissingScreen({ route, navigation }: Props) {
  const { id } = route.params;
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [physicalDescription, setPhysicalDescription] = useState("");
  const [clothingDescription, setClothingDescription] = useState("");
  const [additionalInfo, setAdditionalInfo] = useState("");

  useEffect(() => {
    missingApi.retrieve(id).then((person) => {
      setPhysicalDescription(person.physical_description);
      setClothingDescription(person.clothing_description);
      setAdditionalInfo(person.additional_info);
      setLoading(false);
    });
  }, [id]);

  async function handleSubmit() {
    setSubmitting(true);
    try {
      await missingApi.update(id, {
        physical_description: physicalDescription,
        clothing_description: clothingDescription,
        additional_info: additionalInfo,
      });
      navigation.goBack();
    } catch {
      showAlert("Não foi possível guardar as alterações");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <Loading />;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Editar informações do caso</Text>
        <Input label="Características físicas" value={physicalDescription} onChangeText={setPhysicalDescription} multiline />
        <Input label="Vestuário" value={clothingDescription} onChangeText={setClothingDescription} multiline />
        <Input label="Informações adicionais" value={additionalInfo} onChangeText={setAdditionalInfo} multiline />
        <Button label="Guardar alterações" onPress={handleSubmit} loading={submitting} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.colors.surface },
  container: { padding: theme.spacing.lg, gap: theme.spacing.sm },
  title: { fontFamily: theme.fontFamily.bold, fontSize: theme.typography.headlineLg.fontSize, color: theme.colors.onSurface },
});
